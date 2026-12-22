-- One new table for the street's money and friendship. No existing table or row changes.
CREATE TABLE "TownSave" (
    "userId" TEXT NOT NULL,
    "rev" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TownSave_pkey" PRIMARY KEY ("userId")
);
ALTER TABLE "TownSave" ADD CONSTRAINT "TownSave_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Closed to Supabase's public API, like every other table.
ALTER TABLE "TownSave" ENABLE ROW LEVEL SECURITY;
