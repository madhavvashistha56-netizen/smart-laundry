# API examples

## Register customer
POST /api/auth/register
{"name":"Demo Customer","email":"customer@example.com","phone":"9999999999","password":"Password123"}

## Create order (owner/staff token)
POST /api/orders
{
  "customerId":"CUSTOMER_UUID",
  "serviceId":"SERVICE_UUID",
  "pricingType":"item",
  "garments":[
    {"itemName":"Shirt","quantity":2,"unitPrice":25},
    {"itemName":"Trousers","quantity":1,"unitPrice":40}
  ],
  "pickupSlot":"2026-12-28T10:00:00.000Z",
  "deliverySlot":"2026-12-29T16:00:00.000Z"
}

## Track
GET /api/track/LAU-TRACKINGCODE
