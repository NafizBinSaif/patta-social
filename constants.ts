
export const INITIAL_PATTA_BALANCE = 100;
export const MESSAGE_COST = 1;
export const MIN_TIP_AMOUNT = 5;

export const QUESTS = [
  {
    id: 'q1',
    title: 'Daily Voice',
    description: 'Post 1 time today',
    reward: 10,
    requirementType: 'post',
    requirementValue: 1,
  },
  {
    id: 'q2',
    title: 'Engager',
    description: 'Leave 3 comments on posts',
    reward: 15,
    requirementType: 'comment',
    requirementValue: 3,
  },
  {
    id: 'q3',
    title: 'Generous Heart',
    description: 'Tip 2 creators',
    reward: 20,
    requirementType: 'tip',
    requirementValue: 2,
  }
];

export const ACHIEVEMENTS = [
  {
    id: 'a1',
    title: 'First Step',
    description: 'Create your first post',
    reward: 50,
    requirementType: 'post_count',
    requirementValue: 1,
  },
  {
    id: 'a2',
    title: 'Popular',
    description: 'Reach 10 followers',
    reward: 100,
    requirementType: 'follower_count',
    requirementValue: 10,
  },
  {
    id: 'a3',
    title: 'Rich',
    description: 'Earn 500 total Patta from tips',
    reward: 200,
    requirementType: 'patta_earned',
    requirementValue: 500,
  }
];
