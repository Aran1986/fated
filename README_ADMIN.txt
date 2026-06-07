Admin Development Note & Future Roadmap:

The current social media bounty system uses a manual admin approval process. The admin must navigate to the /admin route to manually review submitted URLs and approve/reject them.

### FUTURE AUTOMATIONS TO IMPLEMENT:
1. Automated Verification via Platform APIs:
   - YouTube Data API: Automatically fetch the video, calculate view counts, and determine if it's a positive review. 
   - Instagram Basic Display API / Scrapers: Verify if a submitted story/post is live and valid.
   - Reddit API: Verify karma/votes on the submitted post.
   - Webhook Listeners: Automatically ping our server when an approved affiliate posts new content.

2. View-based Rewards:
   - Expand the API integration to periodically check the view counts (e.g., YouTube views, Tiktok views) of approved submissions and automatically dispense bonus Stardust based on reach/views.

3. Affiliate Purchasing Commissions:
   - Implement the logic to give the "referrer/inviter" an ongoing commission (e.g., 5% or fixed amount) every time their invited user makes an in-app purchase of Stardust tokens. This requires linking the Stripe/payment webhooks to the user's `referrer_id` in the database.