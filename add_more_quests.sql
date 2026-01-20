
-- More Quests & Achievements
-- Run this in your Supabase SQL Editor

INSERT INTO quests (id, title, description, reward, requirement_type, requirement_value) VALUES
('q5', 'Generous Soul', 'Give away 50 Patta in tips.', 75, 'tip_amount', 50),
('q6', 'Content Creator', 'Create 5 posts.', 100, 'post_count', 5),
('q7', 'Community Voice', 'Comment on 5 different posts.', 60, 'comment_count', 5),
('q8', 'High Roller', 'Hold a balance of 500 Patta.', 200, 'balance_hold', 500)
ON CONFLICT (id) DO NOTHING;

INSERT INTO achievements (id, title, description, reward, requirement_type, requirement_value) VALUES
('a4', 'Philanthropist', 'Tip a total of 500 Patta.', 250, 'tip_amount', 500),
('a5', 'The Voice', 'Comment 50 times.', 300, 'comment_count', 50)
ON CONFLICT (id) DO NOTHING;
