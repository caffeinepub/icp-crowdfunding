# ICP Crowdfunding

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Crowdfunding smart contract on ICP (Motoko backend)
- Campaign creation with title, description, goal amount, and deadline
- Contribution system where users can fund campaigns
- Progress tracking toward funding goal
- Withdrawal: campaign creator can withdraw if goal is met after deadline
- Refund: contributors can reclaim funds if goal not met after deadline
- List of all campaigns with status
- Campaign detail view

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend (Motoko):
   - Campaign data type: id, creator, title, description, goal, deadline, totalRaised, contributions map, withdrawn flag
   - createCampaign(title, description, goal, deadline) -> CampaignId
   - getCampaigns() -> [Campaign]
   - getCampaign(id) -> ?Campaign
   - contribute(campaignId) -> Result (with ICP token amount)
   - withdraw(campaignId) -> Result (creator only, goal met, past deadline)
   - refund(campaignId) -> Result (contributor only, goal not met, past deadline)

2. Frontend (React):
   - Home page: list of all campaigns with progress bars
   - Create Campaign form
   - Campaign detail page: contribute, withdraw, refund actions
   - Status badges: Active, Funded, Failed, Withdrawn
