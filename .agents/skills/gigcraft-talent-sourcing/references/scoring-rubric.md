# Candidate Scoring Rubric Presets

Use these weight presets with `score_candidates` based on what the user prioritizes most:

## 1. Balanced Default (General Projects)
```json
{
  "rating": 0.25,
  "reviews": 0.20,
  "priceFit": 0.20,
  "deliveryFit": 0.15,
  "sellerLevel": 0.10,
  "responsiveness": 0.10
}
```

## 2. Quality & Reliability First (Production Code / Mission-Critical Design)
```json
{
  "rating": 0.30,
  "reviews": 0.25,
  "priceFit": 0.10,
  "deliveryFit": 0.10,
  "sellerLevel": 0.15,
  "responsiveness": 0.10
}
```

## 3. Budget-Sensitive (MVP / Exploration)
```json
{
  "rating": 0.20,
  "reviews": 0.15,
  "priceFit": 0.35,
  "deliveryFit": 0.15,
  "sellerLevel": 0.05,
  "responsiveness": 0.10
}
```

## 4. Urgent Turnaround (Tight Deadline)
```json
{
  "rating": 0.20,
  "reviews": 0.15,
  "priceFit": 0.10,
  "deliveryFit": 0.30,
  "sellerLevel": 0.05,
  "responsiveness": 0.20
}
```

## Red-Flag Checklist (Verify in `list_seller_reviews`)
- Repeated recent complaints about missed deadlines or ghosting
- Sudden drop in recent ratings despite a high historical average
- Ambiguous scope in Basic tier designed to force expensive upsells
- Mismatch between gig category/portfolio and the user's specific stack
