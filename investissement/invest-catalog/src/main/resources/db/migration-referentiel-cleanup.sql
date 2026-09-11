-- Referential cleanup migration (also applied at startup by BankReferentielBootstrap)
-- Run manually if needed against pfe_investmorocco

-- Bank referentials are seeded into type_referentiel with groupes:
-- INSTITUTION_BANCAIRE, PRODUIT_BANCAIRE, TYPE_BANQUE, TYPE_PRODUIT_BANCAIRE

-- After migration, legacy columns are dropped:
-- ALTER TABLE produit_financier DROP COLUMN IF EXISTS link_title;
-- ALTER TABLE produit_financier DROP COLUMN IF EXISTS institution_name;
-- ALTER TABLE produit_financier DROP COLUMN IF EXISTS produit_bancaire;
-- ALTER TABLE produit_financier DROP COLUMN IF EXISTS type_banque;
-- ALTER TABLE produit_financier DROP COLUMN IF EXISTS type_produit;
-- ALTER TABLE mecanisme_financement DROP COLUMN IF EXISTS fichier_image;
-- ALTER TABLE partenaire DROP COLUMN IF EXISTS link_title;
-- Rapport split: incitation rows -> rapport_incitation; then:
-- ALTER TABLE rapport_reglementation DROP COLUMN IF EXISTS rapport_type;
-- ALTER TABLE rapport_reglementation DROP COLUMN IF EXISTS background_uri;
-- ALTER TABLE accord DROP COLUMN IF EXISTS date_signature;
