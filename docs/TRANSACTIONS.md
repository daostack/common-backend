| Endpoint                                                | Method | Description                                  | Should Use Transaction | Is Using Transaction |
| ------------------------------------------------------- | ------ | -------------------------------------------- | ---------------------- | -------------------- |
| /users/create                                           | POST   | Creates a user                               | Yes                    | Yes                  |
| /users/follow-feed-item                                 | POST   | Follows a feed item                          | Yes                    | N/A                  |
| /users/update                                           | PUT    | Updates a user                               | Yes                    | N/A                  |
| /users/delete                                           | PUT    | Marks a user as deleted                      | Yes                    | N/A                  |
| /users/inbox                                            | GET    | Gets a user's inbox                          | No                     | N/A                  |
| /commons/mark-feed-object-seen-for-user                 | POST   | Marks a feed object as seen for a user       | Yes                    | N/A                  |
| /commons/create                                         | POST   | Creates a common                             | Yes                    | N/A                  |
| /commons/:commonId/feed-items                           | GET    | Gets feed items for a common                 | No                     | N/A                  |
| /commons/subcommon/create                               | POST   | Creates a subcommon                          | Yes                    | N/A                  |
| /commons/update                                         | POST   | Updates a common                             | Yes                    | N/A                  |
| /commons/search                                         | GET    | Searches for commons                         | No                     | N/A                  |
| /commons/deactivate                                     | POST   | Deactivates a common                         | Yes                    | N/A                  |
| /commons/immediate-contribution                         | POST   | Makes an immediate contribution to a common  | Yes                    | N/A                  |
| /commons/leave                                          | POST   | Leaves a common                              | Yes                    | N/A                  |
| /commons/set-supporters-flow                            | POST   | Sets supporters flow for a common            | Yes                    | N/A                  |
| /commons/accept-rules                                   | POST   | Accepts the rules of a common                | Yes                    | N/A                  |
| /metadata/app                                           | GET    | Gets app metadata                            | No                     | N/A                  |
| /metadata/headers                                       | GET    | Gets request headers                         | No                     | N/A                  |
| /metadata/helper                                        | POST   | A helper endpoint (DEV, LOCAL, STAGING only) | -                      | -                    |
| /metadata/add-common-users                              | POST   | Adds common users (DEV, LOCAL, STAGING only) | -                      | -                    |
| /payme/payin/update-buyer-token-status                  | GET    | Updates buyer token status                   | No                     | N/A                  |
| /payme/payin/update-payment-status                      | GET    | Updates payment status                       | No                     | N/A                  |
| /payme/payin/create-buyer-token-page                    | POST   | Creates buyer token page                     | Yes                    | N/A                  |
| /payme/listener                                         | POST   | Listener for payme events                    | Yes                    | N/A                  |
| /payout-docs/trustee-decision                           | POST   | Add trustee decision for payout docs         | Yes                    | N/A                  |
| /payout-docs/add                                        | POST   | Add payout docs                              | Yes                    | N/A                  |
| /payout-docs/delete                                     | DELETE | Delete payout docs                           | Yes                    | N/A                  |
| /bank-account-details/add                               | POST   | Add bank account details                     | Yes                    | N/A                  |
| /bank-account-details/get                               | GET    | Get bank account details                     | No                     | N/A                  |
| /bank-account-details/delete                            | DELETE | Delete bank account details                  | Yes                    | N/A                  |
| /bank-account-details/update                            | PATCH  | Update bank account details                  | Yes                    | N/A                  |
| /proposals/vote                                         | POST   | Create a new vote for a proposal             | Yes                    | N/A                  |
| /proposals/vote                                         | PATCH  | Update a vote for a proposal                 | Yes                    | N/A                  |
| /proposals/create                                       | POST   | Create a new proposal                        | Yes                    | N/A                  |
| /proposals/edit-args                                    | POST   | Edit a proposal's arguments                  | Yes                    | N/A                  |
| /proposals/retract                                      | POST   | Retract a proposal                           | Yes                    | N/A                  |
| /proposals/invitation/complete                          | POST   | Complete an invitation                       | Yes                    | N/A                  |
| /proposals/action                                       | POST   | Execute an action for a proposal             | Yes                    | N/A                  |
| /proposals/get-all-eligible-proposal-voters/:proposalId | GET    | Get all eligible voters for a proposal       | No                     | N/A                  |
| /subscriptions/cancel                                   | POST   | Cancel a subscription                        | Yes                    | N/A                  |
| /subscriptions/update                                   | POST   | Update a subscription                        | Yes                    | N/A                  |
| /discussions/create                                     | POST   | Create a new discussion                      | Yes                    | N/A                  |
| /discussions/visibility                                 | PATCH  | Update discussion visibility                 | Yes                    | N/A                  |
| /discussions/message                                    | POST   | Create a new message in a discussion         | Yes                    | N/A                  |
| /discussions/message                                    | PATCH  | Update a message in a discussion             | Yes                    | N/A                  |
| /discussions/message                                    | DELETE | Delete a message in a discussion             | Yes                    | N/A                  |
| /moderation/report                                      | POST   | Report content                               | No                     | N/A                  |
| /moderation/hide                                        | POST   | Hide content                                 | Yes                    | N/A                  |
| /moderation/show                                        | POST   | Show hidden content                          | Yes                    | N/A                  |
| /notifications/send-email                               | POST   | Send an email notification                   | Yes                    | N/A                  |
| /notifications/seen                                     | POST   | Mark a notification as seen                  | Yes                    | N/A                  |
| /governance/create                                      | POST   | Create a governance project                  | Yes                    | N/A                  |
| /governance/updateRules                                 | POST   | Update governance rules                      | Yes                    | N/A                  |
| /governance/update                                      | POST   | Update governance project                    | Yes                    | N/A                  |
| /governance/addCommonMembersToProject                   | POST   | Add common members to a governance project   | Yes                    | N/A                  |
| /reports                                                | GET    | Get the reports archive                      | No                     | N/A                  |
