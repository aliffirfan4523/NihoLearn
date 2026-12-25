-- One new table for the town seen from above. No existing table or row changes.
CREATE TABLE "Town25Save" (
    "userId" TEXT NOT NULL,
    "rev" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Town25Save_pkey" PRIMARY KEY ("userId")
);
ALTER TABLE "Town25Save" ADD CONSTRAINT "Town25Save_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Closed to Supabase's public API, like every other table.
ALTER TABLE "Town25Save" ENABLE ROW LEVEL SECURITY;
