-- Precuenta para llevar: anexar ficha de domicilio al final (apagado por defecto).
ALTER TABLE "config_restaurante"
  ADD COLUMN "precuenta_anexar_domicilio" BOOLEAN NOT NULL DEFAULT false;
