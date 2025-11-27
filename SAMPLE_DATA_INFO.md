# Sample Data Information

## Overview
The database has been pre-populated with sample data to help you get started quickly. This data represents real Nigerian VTU services and pricing.

## ⚠️ Important Notice

**This is a production-ready application with SAMPLE DATA for demonstration purposes.**

### Sample Data Included:
- ✅ **21 Data Plans** across all Nigerian networks
- ✅ **16 Cable TV Plans** for DSTV, GOTV, and Startimes
- ✅ **Default Profit Margins** (10% for all services)

### What You Should Do:

#### Option 1: Keep the Sample Data (Recommended for Testing)
If you want to test the platform first:
1. Keep the data as is
2. Test all features
3. Create test transactions
4. When ready for production, you can:
   - Update prices to match your actual costs
   - Add/remove plans as needed
   - Adjust profit margins

#### Option 2: Delete Sample Data (For Production)
If you want to start fresh:

```sql
-- Delete all data plans
DELETE FROM data_plans;

-- Delete all cable plans
DELETE FROM cable_plans;

-- Reset profit margins to your preferred values
UPDATE profit_margins SET margin_percentage = 15 WHERE service_type = 'airtime';
UPDATE profit_margins SET margin_percentage = 12 WHERE service_type = 'data';
-- etc.
```

Then add your own data through:
1. **Admin Panel**: Use the UI to add plans (future feature)
2. **Direct SQL**: Insert your own plans via Supabase SQL editor
3. **API**: Create an import feature to bulk upload plans

## Sample Data Details

### Data Plans (21 plans)

#### MTN SME Data Plans (6 plans)
- 500MB - ₦150 (30 days)
- 1GB - ₦280 (30 days)
- 2GB - ₦560 (30 days)
- 3GB - ₦840 (30 days)
- 5GB - ₦1,400 (30 days)
- 10GB - ₦2,800 (30 days)

#### Airtel CG Data Plans (5 plans)
- 500MB - ₦140 (30 days)
- 1GB - ₦270 (30 days)
- 2GB - ₦540 (30 days)
- 5GB - ₦1,350 (30 days)
- 10GB - ₦2,700 (30 days)

#### Glo Data Plans (5 plans)
- 1GB - ₦250 (30 days)
- 2GB - ₦500 (30 days)
- 3GB - ₦750 (30 days)
- 5GB - ₦1,250 (30 days)
- 10GB - ₦2,500 (30 days)

#### 9mobile Data Plans (5 plans)
- 500MB - ₦130 (30 days)
- 1GB - ₦260 (30 days)
- 2.5GB - ₦650 (30 days)
- 5GB - ₦1,300 (30 days)
- 10GB - ₦2,600 (30 days)

### Cable TV Plans (16 plans)

#### DSTV Plans (6 plans)
- DStv Padi - ₦2,500
- DStv Yanga - ₦3,500
- DStv Confam - ₦6,200
- DStv Compact - ₦10,500
- DStv Compact Plus - ₦16,700
- DStv Premium - ₦24,500

#### GOTV Plans (5 plans)
- GOtv Smallie - ₦1,300
- GOtv Jinja - ₦2,250
- GOtv Jolli - ₦3,300
- GOtv Max - ₦4,850
- GOtv Supa - ₦6,400

#### Startimes Plans (5 plans)
- Startimes Nova - ₦1,200
- Startimes Basic - ₦2,100
- Startimes Smart - ₦2,800
- Startimes Classic - ₦3,500
- Startimes Super - ₦5,500

### Profit Margins (5 settings)
- Airtime: 10%
- Data: 10%
- Electricity: 10%
- Cable TV: 10%
- Betting: 10%

## Managing Sample Data

### View Data Plans
```sql
-- View all data plans
SELECT * FROM data_plans ORDER BY provider, price;

-- View plans by network
SELECT * FROM data_plans WHERE provider = 'mtn';
```

### View Cable Plans
```sql
-- View all cable plans
SELECT * FROM cable_plans ORDER BY provider, price;

-- View plans by provider
SELECT * FROM cable_plans WHERE provider = 'dstv';
```

### Update Prices
```sql
-- Update a specific plan price
UPDATE data_plans 
SET price = 300 
WHERE plan_code = 'MTN-1GB-30';

-- Update cable plan price
UPDATE cable_plans 
SET price = 2600 
WHERE plan_code = 'DSTV-PADI';
```

### Add New Plans
```sql
-- Add a new data plan
INSERT INTO data_plans (provider, plan_name, data_amount, validity, price, plan_code)
VALUES ('mtn', 'MTN 20GB SME', '20GB', '30 days', 5600, 'MTN-20GB-30');

-- Add a new cable plan
INSERT INTO cable_plans (provider, plan_name, price, plan_code)
VALUES ('dstv', 'DStv Asian', 8500, 'DSTV-ASIAN');
```

### Deactivate Plans
```sql
-- Deactivate a data plan (won't show in UI)
UPDATE data_plans 
SET is_active = false 
WHERE plan_code = 'MTN-500MB-30';

-- Reactivate a plan
UPDATE data_plans 
SET is_active = true 
WHERE plan_code = 'MTN-500MB-30';
```

## Data Management Best Practices

### 1. Regular Price Updates
- Monitor competitor prices
- Update your prices accordingly
- Keep profit margins competitive

### 2. Plan Availability
- Deactivate unavailable plans instead of deleting
- This preserves transaction history
- Can reactivate when available again

### 3. New Plans
- Add new plans as providers introduce them
- Use consistent naming conventions
- Ensure plan codes are unique

### 4. Profit Margins
- Review margins regularly
- Adjust based on market conditions
- Consider different margins for different services

## Admin Panel Features

### Current Features
- ✅ View all users
- ✅ Update profit margins
- ✅ Monitor transactions
- ✅ View revenue analytics

### Future Enhancements (You Can Add)
- Plan management UI
- Bulk plan import/export
- Price history tracking
- Automated price updates
- Plan usage analytics

## Database Access

### Via Supabase Dashboard
1. Go to https://app.supabase.com
2. Select your project
3. Go to Table Editor
4. Select table (data_plans, cable_plans, etc.)
5. Edit directly in the UI

### Via SQL Editor
1. Go to SQL Editor in Supabase
2. Write your queries
3. Execute and view results

### Via Application
- Currently: Read-only for users
- Admin: Can update profit margins
- Future: Add CRUD UI for plans

## Pricing Notes

### Data Plan Pricing
- Prices are base costs (before profit margin)
- SME plans are typically cheaper than direct plans
- CG (Corporate Gifting) plans have different pricing
- Prices vary by network and data amount

### Cable TV Pricing
- Prices are monthly subscription costs
- Premium packages cost more
- Prices may change based on provider updates
- Some plans have HD/SD variants

### Profit Margin Application
- Applied automatically at purchase time
- Example: ₦1000 base + 10% margin = ₦1100 charged
- User pays ₦1100, you earn ₦100 profit
- Configurable per service type

## Data Integrity

### Constraints
- Plan codes must be unique
- Prices must be positive
- Profit margins must be 5-30%
- All plans have validity periods

### Relationships
- Data plans → Network providers
- Cable plans → TV providers
- Transactions → Plans (via metadata)
- Profit margins → Service types

## Backup and Recovery

### Supabase Automatic Backups
- Daily backups enabled
- Point-in-time recovery available
- Can restore to any point in last 7 days

### Manual Backup
```sql
-- Export data plans
COPY data_plans TO '/path/to/backup/data_plans.csv' CSV HEADER;

-- Export cable plans
COPY cable_plans TO '/path/to/backup/cable_plans.csv' CSV HEADER;
```

## Questions?

### Need to Update Prices?
Use the SQL queries above or Supabase dashboard

### Need to Add More Plans?
Follow the INSERT examples above

### Need to Remove Sample Data?
Use the DELETE queries at the top of this document

### Need Help?
- Check Supabase documentation
- Review the database schema in migration files
- Contact support

---

**Remember**: This sample data is for demonstration. Update it to match your actual service costs and offerings before going live!
