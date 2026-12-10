# Multitenant y roles

- Cada negocio es un tenant con plan (Básico, Pro, Empresa), igual que Blyfast. El plan limita los cobradores activos; clientes y créditos son ilimitados.
- `tenant_id` en todas las tablas; el token trae el negocio activo. Un usuario puede trabajar en varios negocios y elige al entrar.
- Permisos por negocio, revisados en el router (`meta.permission`), en la navegación (`useNavigation`) y en el backend:

| Permiso | Dueño | Administrador | Supervisor | Cobrador |
|---|---|---|---|---|
| dashboard-read, live-map-read | ✓ | ✓ | ✓ | |
| loans-create, payments-create, expenses-create | ✓ | ✓ | ✓ | ✓ |
| loans-rate-edit, payments-void | ✓ | ✓ | | |
| loans-approve, routes-manage | ✓ | ✓ | ✓ | |
| settlement-manage, cash-manage, users-manage | ✓ | ✓ | | |
| settings-manage | ✓ | | | |
| collect-operate | | | | ✓ |
| platform-manage | solo súper administrador de Cobro Fácil | | | |

- Cada cobrador tiene rutas, base diaria y tope para prestar sin aprobación; puede o no cambiar el interés.
- Los roles personalizados se arman en la matriz de permisos (RolesView).
