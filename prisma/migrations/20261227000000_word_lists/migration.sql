-- Two new tables for learners' own word lists. No existing table or row changes.
CREATE TABLE "WordList" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WordList_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "WordListWord" (
    "listId" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WordListWord_pkey" PRIMARY KEY ("listId","wordId")
);
CREATE INDEX "WordList_userId_idx" ON "WordList"("userId");
ALTER TABLE "WordList" ADD CONSTRAINT "WordList_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WordListWord" ADD CONSTRAINT "WordListWord_listId_fkey" FOREIGN KEY ("listId") REFERENCES "WordList"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Closed to Supabase's public API, like every other table.
ALTER TABLE "WordList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WordListWord" ENABLE ROW LEVEL SECURITY;
