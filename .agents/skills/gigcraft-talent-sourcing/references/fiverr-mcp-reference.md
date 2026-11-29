# Official Fiverr MCP Reference (`https://mcp.fiverr.com/mcp`)

Verified live tool inventory for Fiverr's official Streamable HTTP MCP server (`Fiverr-MCP` v1.0.0, protocol `2025-03-26`).

## Model-Callable Tools (7)

1. **`find_freelancers`**
   - `brief` (string, required): Detailed description of work needed.
   - `filters` (object, optional):
     - `seller_level`: `"level_one_seller" | "level_two_seller" | "top_rated_seller"`
     - `seller_language`: ISO 639-1 codes, e.g. `["en", "es"]`
     - `seller_location`: ISO 3166-1 alpha-2 codes, e.g. `["AU", "US", "GB"]`
     - `delivery_time`: integer > 0 (maximum delivery days)
     - `budget`: `[min, max]` (non-negative numbers, `min <= max`)
   - Returns at most **5 sellers per call** with `url`, `username`, `displayName`, `rating.score`, `countryName`, `languageCodes`, `skills`, `completedOrdersCount`, `responseTimeHours`, `oneLinerTitle`, `userBuyingReviewsCount`.

2. **`get_seller_profile`**
   - `username` (string, required): Seller's Fiverr username.

3. **`get_seller_reviews_summary`**
   - `username` (string, required): Aggregate rating score & review count.

4. **`list_seller_gigs`**
   - `username` (string, required)
   - `limit` (integer, 10–50, default 20)
   - `end_cursor` (string, optional): Pagination cursor while `has_next_page` is `true`.

5. **`list_seller_reviews`**
   - `username` (string, required)
   - `sort_by`: `"recent"` (default) or `"relevant"`
   - `limit` (integer, 10–50, default 20)
   - `end_cursor` (string, optional)

6. **`talk_to_mira`**
   - `message` (string, required): User's words describing the hiring need.
   - `workspace_key` (string, default `""`): Pass `""` only on turn 1; echo back the returned `workspaceKey` on subsequent turns.
   - Optional widget params: `turn_id`, `widget_id`, `option_id`.

7. **`take_brief_to_mira`**
   - `workspace_key` (string): Hands off the scoped brief to Fiverr.com sign-in/sign-up flow.

## Widget-Only Tools (Do NOT Call Directly)
- `get_freelancer_overview` (`_meta.ui.visibility: ["app"]`)
- `submit_feedback` (`_meta.ui.visibility: ["app"]`)
