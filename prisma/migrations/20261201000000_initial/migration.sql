BEGIN;
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PROCESSING', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MovementType" AS ENUM ('RECEIPT', 'ADJUSTMENT', 'SALE', 'CANCELLATION');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "categoryId" UUID NOT NULL,
    "price" DECIMAL(14,2) NOT NULL,
    "cost" DECIMAL(14,2) NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "minStock" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "status" "ProductStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "number" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "createdById" UUID NOT NULL,
    "cancelledById" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "orderId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "unitPrice" DECIMAL(14,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "productId" UUID NOT NULL,
    "orderItemId" UUID,
    "actorId" UUID NOT NULL,
    "type" "MovementType" NOT NULL,
    "quantityDelta" INTEGER NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "Product_categoryId_name_idx" ON "Product"("categoryId", "name");

-- CreateIndex
CREATE INDEX "Product_createdAt_id_idx" ON "Product"("createdAt", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");

-- CreateIndex
CREATE INDEX "Order_createdById_idx" ON "Order"("createdById");

-- CreateIndex
CREATE INDEX "Order_cancelledById_idx" ON "Order"("cancelledById");

-- CreateIndex
CREATE INDEX "Order_createdAt_id_idx" ON "Order"("createdAt", "id");

-- CreateIndex
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_productId_idx" ON "OrderItem"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "OrderItem_orderId_productId_key" ON "OrderItem"("orderId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "OrderItem_id_productId_key" ON "OrderItem"("id", "productId");

-- CreateIndex
CREATE INDEX "StockMovement_productId_createdAt_idx" ON "StockMovement"("productId", "createdAt");

-- CreateIndex
CREATE INDEX "StockMovement_actorId_idx" ON "StockMovement"("actorId");

-- CreateIndex
CREATE UNIQUE INDEX "StockMovement_orderItemId_type_key" ON "StockMovement"("orderItemId", "type");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_orderItemId_productId_fkey" FOREIGN KEY ("orderItemId", "productId") REFERENCES "OrderItem"("id", "productId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Constraints beyond Prisma's schema language.
ALTER TABLE "Product" ADD CHECK (sku <> '' AND sku = upper(btrim(sku))),
 ADD CHECK (btrim(name) <> '' AND price >= 0 AND cost >= 0 AND stock >= 0 AND "minStock" >= 0
 AND price <> 'NaN' AND cost <> 'NaN');
ALTER TABLE "Category" ADD CHECK (btrim(name) <> '');
ALTER TABLE "User" ADD CHECK (email <> '' AND email = lower(btrim(email)));
ALTER TABLE "Order" ADD CHECK (btrim("customerName") <> '' AND btrim(number) <> ''),
 ADD CHECK ((status = 'CANCELLED') = ("cancelledById" IS NOT NULL));
ALTER TABLE "OrderItem" ADD CHECK (quantity > 0 AND "unitPrice" >= 0 AND "unitPrice" <> 'NaN');
ALTER TABLE "StockMovement" ADD CHECK (
 (type = 'RECEIPT' AND "orderItemId" IS NULL AND "quantityDelta" > 0) OR
 (type = 'ADJUSTMENT' AND "orderItemId" IS NULL AND "quantityDelta" <> 0) OR
 (type = 'SALE' AND "orderItemId" IS NOT NULL AND "quantityDelta" < 0) OR
 (type = 'CANCELLATION' AND "orderItemId" IS NOT NULL AND "quantityDelta" > 0)
);

CREATE FUNCTION sf_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 RAISE EXCEPTION '% entries are immutable', TG_TABLE_NAME USING ERRCODE = '23514';
END $$;
CREATE TRIGGER protect_movements BEFORE UPDATE OR DELETE ON "StockMovement" FOR EACH ROW EXECUTE FUNCTION sf_immutable();
CREATE TRIGGER protect_items BEFORE UPDATE OR DELETE ON "OrderItem" FOR EACH ROW EXECUTE FUNCTION sf_immutable();

CREATE FUNCTION sf_protect_balance() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF (TG_OP = 'INSERT' AND NEW.stock <> 0) OR
    (TG_OP = 'UPDATE' AND NEW.stock <> OLD.stock AND pg_trigger_depth() = 1) THEN
   RAISE EXCEPTION 'Change stock through StockMovement' USING ERRCODE = '23514';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER protect_balance BEFORE INSERT OR UPDATE OF stock ON "Product" FOR EACH ROW EXECUTE FUNCTION sf_protect_balance();

CREATE FUNCTION sf_apply_movement() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.type IN ('SALE','CANCELLATION') AND pg_trigger_depth() = 1 THEN
   RAISE EXCEPTION 'Order movements are generated by the order workflow' USING ERRCODE = '23514';
 END IF;
 -- Concurrent updates lock the same product row and recheck the predicate.
 UPDATE "Product" SET stock = stock + NEW."quantityDelta", "updatedAt" = now()
 WHERE id = NEW."productId" AND stock::bigint + NEW."quantityDelta" >= 0;
 IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient stock or unknown product' USING ERRCODE = '23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER apply_movement AFTER INSERT ON "StockMovement" FOR EACH ROW EXECUTE FUNCTION sf_apply_movement();

CREATE FUNCTION sf_snapshot_item() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE order_status "OrderStatus"; p "Product"%ROWTYPE;
BEGIN
 SELECT status INTO STRICT order_status FROM "Order" WHERE id = NEW."orderId" FOR UPDATE;
 IF order_status <> 'PENDING' THEN RAISE EXCEPTION 'Items require a pending order' USING ERRCODE = '23514'; END IF;
 SELECT * INTO STRICT p FROM "Product" WHERE id = NEW."productId" FOR UPDATE;
 IF p.status <> 'ACTIVE' THEN RAISE EXCEPTION 'Product is inactive' USING ERRCODE = '23514'; END IF;
 NEW.name := p.name; NEW.sku := p.sku; NEW."unitPrice" := p.price;
 RETURN NEW;
END $$;
CREATE TRIGGER snapshot_item BEFORE INSERT ON "OrderItem" FOR EACH ROW EXECUTE FUNCTION sf_snapshot_item();

CREATE FUNCTION sf_sell_item() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO "StockMovement" ("productId","orderItemId","actorId",type,"quantityDelta","createdAt","updatedAt")
 SELECT NEW."productId",NEW.id,"createdById",'SALE',-NEW.quantity,NEW."createdAt",NEW."createdAt"
 FROM "Order" WHERE id = NEW."orderId";
 RETURN NEW;
END $$;
CREATE TRIGGER sell_item AFTER INSERT ON "OrderItem" FOR EACH ROW EXECUTE FUNCTION sf_sell_item();

CREATE FUNCTION sf_require_items() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM "OrderItem" WHERE "orderId" = NEW.id) THEN
   RAISE EXCEPTION 'Create the order and its items in one transaction' USING ERRCODE = '23514';
 END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER require_items AFTER INSERT ON "Order" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION sf_require_items();

CREATE FUNCTION sf_order_transition() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP = 'INSERT' THEN
   IF NEW.status <> 'PENDING' THEN RAISE EXCEPTION 'Orders start pending' USING ERRCODE = '23514'; END IF;
   RETURN NEW;
 END IF;
 IF NEW.status = OLD.status THEN
   IF OLD."cancelledById" IS DISTINCT FROM NEW."cancelledById" THEN RAISE EXCEPTION 'Cancellation actor is immutable' USING ERRCODE = '23514'; END IF;
   RETURN NEW;
 END IF;
 IF NOT ((OLD.status = 'PENDING' AND NEW.status IN ('PROCESSING','CANCELLED')) OR
         (OLD.status = 'PROCESSING' AND NEW.status IN ('PAID','CANCELLED'))) THEN
   RAISE EXCEPTION 'Invalid order transition from % to %', OLD.status, NEW.status USING ERRCODE = '23514';
 END IF;
 IF NEW.status = 'CANCELLED' THEN
   INSERT INTO "StockMovement" ("productId","orderItemId","actorId",type,"quantityDelta","createdAt","updatedAt")
   SELECT "productId",id,NEW."cancelledById",'CANCELLATION',quantity,NEW."updatedAt",NEW."updatedAt"
   FROM "OrderItem" WHERE "orderId" = NEW.id ORDER BY "productId";
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER order_transition BEFORE INSERT OR UPDATE OF status,"cancelledById" ON "Order" FOR EACH ROW EXECUTE FUNCTION sf_order_transition();

COMMIT;
