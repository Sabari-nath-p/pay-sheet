# Customer Analytics API Documentation

## Overview

The Customer Analytics API provides company owners with comprehensive insights into their customers' billing and payment data. This endpoint enables business owners to track customer performance, outstanding balances, and payment patterns.

## Endpoint Details

### GET /company-owners/customers/analytics

Retrieves a paginated list of customers with detailed bill analytics for the authenticated company owner.

## Authentication

- **Required**: JWT Bearer token
- **Role**: Company Owner only
- **Scope**: Company owners can only access customers linked to their company

```http
Authorization: Bearer <your-jwt-token>
```

## Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `customerId` | string | No | - | Filter by customer ID (partial, case-insensitive search) |
| `page` | number | No | 1 | Page number for pagination (minimum: 1) |
| `limit` | number | No | 10 | Items per page (minimum: 1, maximum: 100) |

## Request Examples

### Basic Request
```http
GET /company-owners/customers/analytics
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### With Filtering
```http
GET /company-owners/customers/analytics?customerId=CUST001
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### With Pagination
```http
GET /company-owners/customers/analytics?page=2&limit=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### Combined Parameters
```http
GET /company-owners/customers/analytics?customerId=RETAIL&page=1&limit=15
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

## Response Structure

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Customer analytics retrieved successfully",
  "data": [
    {
      "id": "cm1234567890abcdef",
      "customerId": "CUST001",
      "shopName": "ABC Electronics Store",
      "phoneNumber": "+1234567890",
      "vat": "VAT123456",
      "description": "Electronics retailer in downtown area",
      "isActive": true,
      "totalBills": 15,
      "totalAmount": 15750.50,
      "paidAmount": 12500.00,
      "pendingAmount": 3250.50,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 25,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Response Fields

### Customer Data Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique customer UUID from database |
| `customerId` | string | Custom customer ID used for login |
| `shopName` | string | Name of customer's shop/business |
| `phoneNumber` | string | Customer's contact phone number |
| `vat` | string\|null | Customer's VAT registration number |
| `description` | string\|null | Additional notes about the customer |
| `isActive` | boolean | Whether the customer account is active |
| `totalBills` | number | Total number of bills for this customer |
| `totalAmount` | number | Sum of all bill amounts |
| `paidAmount` | number | Sum of all completed payments |
| `pendingAmount` | number | Outstanding balance (totalAmount - paidAmount) |
| `createdAt` | string | ISO date when customer was created |

### Pagination Fields

| Field | Type | Description |
|-------|------|-------------|
| `currentPage` | number | Current page number |
| `totalPages` | number | Total number of pages available |
| `totalItems` | number | Total number of customers matching filter |
| `itemsPerPage` | number | Number of items per page |
| `hasNextPage` | boolean | Whether more pages exist |
| `hasPreviousPage` | boolean | Whether previous pages exist |

## Error Responses

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Company owner not found",
  "error": "NotFound"
}
```

### 400 Bad Request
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

## Analytics Calculations

### Total Bills
Count of all bills created for the customer by the company.

### Total Amount
Sum of all bill amounts for the customer.

### Paid Amount
Sum of all completed payments received from the customer.

### Pending Amount
Outstanding balance calculated as: `totalAmount - paidAmount`

## Use Cases

1. **Customer Performance Review**: Track which customers have the highest billing volumes
2. **Outstanding Balance Management**: Identify customers with pending payments
3. **Payment Pattern Analysis**: Monitor payment behavior and collection efficiency
4. **Business Intelligence**: Generate reports for business decision making

## Rate Limiting

Standard API rate limits apply:
- 100 requests per minute per authenticated user
- 1000 requests per hour per authenticated user

## Support

For API support or questions, please contact the development team or refer to the main API documentation at `/api/docs`.
