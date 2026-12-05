# Server code

Route handlers call services for business operations. Keep database access and credentials
inside server modules. The order service will own the transaction for order creation and
stock deduction once the order and inventory rules are approved.
