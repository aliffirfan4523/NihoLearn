-- Two new answers from the start questions. Both are empty for everyone who
-- joined before, and no existing row changes.
ALTER TABLE "User" ADD COLUMN "studyWay" TEXT, ADD COLUMN "purpose" TEXT;
