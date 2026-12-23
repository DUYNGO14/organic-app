# Seller analytics — UI demo

Uses `react-native-gifted-charts@1.4.83` through `SellerRevenueChart`. Screens pass
business points (time interval, value, order count), not library configuration.
The wrapper owns sizing, semantic colors, VND labels, selection and accessible
time controls. Overview uses a line chart; the report uses a bar chart.

Revenue is merchandise after order discounts, attributed to `completedAt`.
Shipping and platform fees are excluded. Refunds are shown separately by
`refundedAt`; this is not a net revenue or payout report. Orders that subsequently
return/refund retain their original completion event. Rankings allocate the
order discount proportionally across merchandise lines.

All intervals are half-open `[from, to)` in Vietnam time (UTC+7). Weeks start
Monday. Current periods compare with the same elapsed portion of the previous
period, capped to that previous calendar period's end. Historical periods use
the full previous period. A zero comparison baseline displays an em dash.

Chart drill-down uses the same completion timestamps as the report; status tab
counts respect the selected revenue interval. Screen readers can select a time
control and open its related orders without relying on SVG hit targets.

When integrating APIs, totals and rankings must come from server aggregation;
do not derive production revenue from a paginated order list. Keep this pure
aggregation implementation for fixtures/tests only.
