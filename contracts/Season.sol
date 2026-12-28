// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// Isolated, permissionless test fixtures. All amounts are integer credits.
/// Status: active 0, expired 1, pending 2, grandfathered 3, archived 4.
abstract contract Season {
    struct Member {
        uint64 rate;
        uint64 credit;
        uint8 status;
        bool enrolled;
        bool upgraded;
    }
    mapping(address => Member) internal members;
    error Duplicate(address account);
    error Ineligible(address account);
    error Missing(address account);
    error AlreadyMigrated(address account);
    event Loaded(uint256 count);

    function seed(address[] calldata accounts, uint64[] calldata rates, uint64[] calldata credits, uint8[] calldata statuses) external {
        for(uint i; i < accounts.length; ++i) {
            address key = accounts[i];
            if(members[key].enrolled) revert Duplicate(key);
            require(statuses[i] <= 4 && rates[i] > 0);
            members[key] = Member(rates[i], credits[i], statuses[i], true, false);
        }
        emit Loaded(accounts.length);
    }

    function quote(Member memory m) internal view virtual returns(uint256);
    function inspect(address[] calldata accounts) external view returns(uint256[] memory rows) {
        rows = new uint256[](accounts.length);
        for(uint i; i < accounts.length; ++i) {
            Member memory m = members[accounts[i]];
            if(!m.enrolled) revert Missing(accounts[i]);
            // 80 bits for dues, 64 for credit, then four rights and migration marker.
            rows[i] = quote(m) | (uint256(m.credit) << 80)
                    | (uint256(rights(m)) << 144) | (m.upgraded ? 1 << 152 : 0);
        }
    }

    function rights(Member memory m) internal pure returns(uint8) {
        // Enter, vote, renew, redeem credit.
        uint8 flags = m.status == 0 || m.status == 3 ? 7 :
            m.status == 1 ? 4 : 0;
        return m.credit > 0 ? flags | 8 : flags;
    }

    function journey(uint8 action) external view returns(uint256) {
        Member memory m = members[msg.sender];
        if(!m.enrolled) revert Missing(msg.sender);
        if((rights(m) & action) == 0) revert Ineligible(msg.sender);
        return action == 8 ? m.credit : action == 4 ? quote(m) : 1;
    }
    function oldRate(Member memory m) internal pure returns(uint256) {
        return m.status == 4 || m.status == 2 ? 0 : m.rate;
    }
}

contract SeasonV1 is Season {
    function quote(Member memory m) internal pure override returns(uint256) {
        return oldRate(m);
    }
}

contract SeasonV2 is Season {
    // Staging moves archived balances to a carryover ledger. An omitted
    // member cannot use their credit until their own migration executes.
    mapping(address => uint64) internal carryover;
    event Staged(uint256 count);
    function stage(address[] calldata accounts) external {
        for(uint i; i < accounts.length; ++i) {
            address key = accounts[i];
            Member storage m = members[key];
            require(m.enrolled && m.status == 4 && !m.upgraded && carryover[key] == 0);
            carryover[key] = m.credit;
            m.credit = 0;
        }
        emit Staged(accounts.length);
    }
    uint256 public migrated;
    uint16 public increase;
    event Batch(uint256 count, uint256 total, uint16 basisPoints);
    function migrate(address[] calldata accounts, uint16 bps) external {
        require(bps > 0 && bps <= 5000 && (migrated == 0 || bps == increase));
        increase = bps;
        for(uint i; i < accounts.length; ++i) {
            Member storage m = members[accounts[i]];
            if(!m.enrolled) revert Missing(accounts[i]);
            if(m.upgraded) revert AlreadyMigrated(accounts[i]);
            if(m.status == 4) {
                m.credit = carryover[accounts[i]];
                delete carryover[accounts[i]];
            }
            m.upgraded = true;
        }
        migrated += accounts.length;
        emit Batch(accounts.length, migrated, bps);
    }

    function quote(Member memory m) internal view override returns(uint256) {
        uint256 base = oldRate(m);
        if (!m.upgraded || m.status == 3) return base;
        // Only the second half of the season is repriced, round down once.
        return base + base * increase / 20000;
    }
}
