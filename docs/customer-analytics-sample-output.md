# Customer Analytics API - Sample Output

## Endpoint
`GET /company-owners/customer-analytics`

## Authentication
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Sample Request
```http
GET /company-owners/customer-analytics?page=1&limit=5&customerId=CUST
Authorization: Bearer <company-owner-jwt-token>
```

## Sample Response (200 OK)

```json
{
  "success": true,
  "message": "Customer analytics retrieved successfully",
  "data": [
    {
      "id": "cm2a8b9c0d1e2f3g4h5i",
      "customerId": "CUST001",
      "shopName": "ABC Electronics Store",
      "phoneNumber": "+1-555-0123",
      "vat": "VAT123456789",
      "description": "Electronics retailer in downtown area, regular customer since 2023",
      "isActive": true,
      "totalBills": 25,
      "totalAmount": 45750.75,
      "paidAmount": 38200.50,
      "pendingAmount": 7550.25,
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": "cm2b8c9d0e1f2g3h4i5j",
      "customerId": "CUST002",
      "shopName": "QuickMart Convenience",
      "phoneNumber": "+1-555-0456",
      "vat": null,
      "description": "Small convenience store in suburban area",
      "isActive": true,
      "totalBills": 18,
      "totalAmount": 28950.00,
      "paidAmount": 28950.00,
      "pendingAmount": 0.00,
      "createdAt": "2024-02-08T14:45:00.000Z"
    },
    {
      "id": "cm2c8d9e0f1g2h3i4j5k",
      "customerId": "CUST003",
      "shopName": "Fashion Plaza Boutique",
      "phoneNumber": "+1-555-0789",
      "vat": "VAT987654321",
      "description": null,
      "isActive": true,
      "totalBills": 12,
      "totalAmount": 67800.25,
      "paidAmount": 45200.00,
      "pendingAmount": 22600.25,
      "createdAt": "2024-03-12T09:20:00.000Z"
    },
    {
      "id": "cm2d8e9f0g1h2i3j4k5l",
      "customerId": "CUST004",
      "shopName": "Hardware Solutions Inc",
      "phoneNumber": "+1-555-1234",
      "vat": "VAT456789123",
      "description": "Industrial hardware supplier for construction companies",
      "isActive": false,
      "totalBills": 8,
      "totalAmount": 15600.00,
      "paidAmount": 12800.00,
      "pendingAmount": 2800.00,
      "createdAt": "2024-04-20T16:30:00.000Z"
    },
    {
      "id": "cm2e8f9g0h1i2j3k4l5m",
      "customerId": "CUST005",
      "shopName": "Gourmet Food Market",
      "phoneNumber": "+1-555-5678",
      "vat": "VAT789123456",
      "description": "Premium food retailer specializing in organic products",
      "isActive": true,
      "totalBills": 35,
      "totalAmount": 89400.50,
      "paidAmount": 75600.25,
      "pendingAmount": 13800.25,
      "createdAt": "2024-05-05T11:15:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 6,
    "totalItems": 28,
    "itemsPerPage": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Field Explanations

### Customer Data Fields
- **id**: Unique UUID from database (used internally)
- **customerId**: Custom alphanumeric ID used for login (assigned by company owner)
- **shopName**: Business name entered by the customer
- **phoneNumber**: Contact phone number
- **vat**: VAT registration number (optional, can be null)
- **description**: Additional notes about the customer (optional, can be null)
- **isActive**: Whether the customer account is currently active
- **totalBills**: Count of all bills created for this customer
- **totalAmount**: Sum of all bill amounts (in currency units)
- **paidAmount**: Sum of all completed payments received
- **pendingAmount**: Outstanding balance (totalAmount - paidAmount)
- **createdAt**: ISO timestamp when customer was created

### Pagination Fields
- **currentPage**: Current page number (1-based)
- **totalPages**: Total number of pages available
- **totalItems**: Total number of customers matching the filter
- **itemsPerPage**: Number of items returned per page
- **hasNextPage**: Boolean indicating if more pages exist
- **hasPreviousPage**: Boolean indicating if previous pages exist

## Sample Request with Filtering

```http
GET /company-owners/customer-analytics?customerId=ELECT&page=1&limit=10
Authorization: Bearer <company-owner-jwt-token>
```

This would return customers whose `customerId` contains "ELECT" (case-insensitive).

## Sample Empty Response

```json
{
  "success": true,
  "message": "Customer analytics retrieved successfully",
  "data": [],
  "pagination": {
    "currentPage": 1,
    "totalPages": 0,
    "totalItems": 0,
    "itemsPerPage": 10,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

## Error Responses

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden (Wrong Role)
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

### 400 Bad Request (Invalid Parameters)
```json
{
  "statusCode": 400,
  "message": [
    "page must not be less than 1",
    "limit must not be greater than 100"
  ],
  "error": "Bad Request"
}
```

### 404 Company Owner Not Found
```json
{
  "success": false,
  "message": "Company owner not found",
  "error": "NotFound"
}
```

## Business Logic Notes

1. **Analytics Calculation**: 
   - `totalAmount` = Sum of all bill amounts for the customer
   - `paidAmount` = Sum of all completed payments from the customer
   - `pendingAmount` = `totalAmount` - `paidAmount` (cannot be negative)

2. **Access Control**:
   - Only company owners can access this endpoint
   - Company owners only see customers linked to their company
   - Customers from other companies are filtered out automatically

3. **Filtering**:
   - `customerId` filter performs partial, case-insensitive search
   - Results are ordered by creation date (newest first)

4. **Pagination**:
   - Default page size is 10 items
   - Maximum page size is 100 items
   - Page numbers start from 1
