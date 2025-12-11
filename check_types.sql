SELECT 
    table_name, 
    column_name, 
    data_type, 
    udt_name,
    column_default
FROM information_schema.columns 
WHERE table_name IN ('Job', 'Application', 'User') 
    AND column_name IN ('status', 'jobType', 'experienceLevel', 'role', 'level', 'type')
ORDER BY table_name, column_name;
