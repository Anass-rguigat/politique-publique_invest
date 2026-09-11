-- Upgrade existing invest_simulator_db: contact details only on authorizations; address only (no city).
USE invest_simulator_db;

-- Fold city into address on authorizations when useful, then drop city.
UPDATE authorizations
SET address = TRIM(BOTH ', ' FROM CONCAT_WS(', ', NULLIF(TRIM(address), ''), NULLIF(TRIM(city), '')))
WHERE city IS NOT NULL AND TRIM(city) <> '';

-- Drop contact columns from administrations (if present).
SET @sql = (
  SELECT IF(
    COUNT(*) > 0,
    'ALTER TABLE administrations DROP COLUMN address, DROP COLUMN city, DROP COLUMN phone, DROP COLUMN email',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'invest_simulator_db'
    AND TABLE_NAME = 'administrations'
    AND COLUMN_NAME = 'address'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Drop city from authorizations (if present).
SET @sql2 = (
  SELECT IF(
    COUNT(*) > 0,
    'ALTER TABLE authorizations DROP COLUMN city',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'invest_simulator_db'
    AND TABLE_NAME = 'authorizations'
    AND COLUMN_NAME = 'city'
);
PREPARE stmt2 FROM @sql2; EXECUTE stmt2; DEALLOCATE PREPARE stmt2;
