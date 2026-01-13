-- Enable Row Level Security on all tables
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- Levels: Everyone can read levels
CREATE POLICY "Anyone can view levels" ON levels FOR SELECT USING (true);

-- Levels: Only super admins can modify levels
CREATE POLICY "Super admins can manage levels" ON levels FOR ALL USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);

-- Profiles: Users can view their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);

-- Profiles: Super admins can view all profiles
CREATE POLICY "Super admins can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);

-- Profiles: Super admins can manage all profiles
CREATE POLICY "Super admins can manage profiles" ON profiles FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);

CREATE POLICY "Super admins can update profiles" ON profiles FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);

CREATE POLICY "Super admins can delete profiles" ON profiles FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);

-- Questions: Everyone can read questions (for tests)
CREATE POLICY "Anyone can view questions" ON questions FOR SELECT USING (true);

-- Questions: Teachers can only manage questions for their assigned level
CREATE POLICY "Teachers can insert questions for their level" ON questions FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND (
      profiles.role = 'super_admin' 
      OR (profiles.role = 'teacher' AND profiles.assigned_level_id = level_id)
    )
  )
);

CREATE POLICY "Teachers can update questions for their level" ON questions FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND (
      profiles.role = 'super_admin' 
      OR (profiles.role = 'teacher' AND profiles.assigned_level_id = level_id)
    )
  )
);

CREATE POLICY "Teachers can delete questions for their level" ON questions FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND (
      profiles.role = 'super_admin' 
      OR (profiles.role = 'teacher' AND profiles.assigned_level_id = level_id)
    )
  )
);

-- Results: Anyone can insert results (students submitting tests)
CREATE POLICY "Anyone can insert results" ON results FOR INSERT WITH CHECK (true);

-- Results: Only admins can view results
CREATE POLICY "Admins can view results" ON results FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('super_admin', 'teacher')
  )
);

-- Results: Only super admins can delete results
CREATE POLICY "Super admins can delete results" ON results FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);
