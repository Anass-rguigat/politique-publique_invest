# Invest Morocco Keycloak login theme

Theme path (source of truth):

`last-version/infra/keycloak/themes/invest-morocco`

Copy into Keycloak if the theme is missing:

```cmd
xcopy /E /I /Y "infra\keycloak\themes\invest-morocco" "C:\keycloak\themes\invest-morocco"
```

Then start the stack with `python scripts/run.py`.

`INVESTMENT-REALM` uses this theme (`loginTheme = invest-morocco`). PP-REALM is unchanged.
