-- One new table for the Watch page. No existing table or row changes.
CREATE TABLE "Video" (
    "id" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "maker" TEXT NOT NULL,
    "seconds" INTEGER NOT NULL,
    "lines" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Video_pkey" PRIMARY KEY ("id")
);

-- Closed to Supabase's public API, like every other table.
ALTER TABLE "Video" ENABLE ROW LEVEL SECURITY;
