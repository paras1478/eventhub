-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "galleryUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "pincode" TEXT,
ADD COLUMN     "promoVideoUrl" TEXT,
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "FormField" ADD COLUMN     "defaultValue" TEXT,
ADD COLUMN     "helpText" TEXT;

-- AlterTable
ALTER TABLE "Registration" ADD COLUMN     "formSchemaSnapshot" JSONB;
