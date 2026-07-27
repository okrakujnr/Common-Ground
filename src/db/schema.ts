import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email'),
  name: text('name').notNull(),
  username: text('username'),
  avatar: text('avatar'),
  bio: text('bio'),
  relationshipStatus: text('relationship_status'),
  friendCode: text('friend_code'),
  xp: integer('xp').default(0),
  level: integer('level').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const friends = pgTable('friends', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  friendUid: text('friend_uid').notNull(),
  friendName: text('friend_name').notNull(),
  friendUsername: text('friend_username'),
  friendAvatar: text('friend_avatar'),
  relationshipCategory: text('relationship_category').default('Best Friends'),
  streakCount: integer('streak_count').default(0),
  bondScore: integer('bond_score').default(85),
  isBestFriend: boolean('is_best_friend').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const gameSessions = pgTable('game_sessions', {
  id: text('id').primaryKey(),
  deckId: text('deck_id').notNull(),
  deckTitle: text('deck_title'),
  category: text('category'),
  currentQuestionIndex: integer('current_question_index').default(0),
  currentStep: text('current_step').default('question'),
  playEnvironment: text('play_environment').default('remote'),
  questionFormatPreference: text('question_format_preference').default('mix'),
  isCompleted: boolean('is_completed').default(false),
  hostUid: text('host_uid').notNull(),
  participants: jsonb('participants'),
  answers: jsonb('answers'),
  readyParticipants: jsonb('ready_participants'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  friends: many(friends),
}));

export const friendsRelations = relations(friends, ({ one }) => ({
  user: one(users, {
    fields: [friends.userId],
    references: [users.uid],
  }),
}));
