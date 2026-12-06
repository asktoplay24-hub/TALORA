-- Raise avatar upload limit to 15 MB (for projects that already ran 0003).
update storage.buckets set file_size_limit = 15728640 where id = 'avatars';
