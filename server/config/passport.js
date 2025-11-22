import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import MicrosoftStrategy from 'passport-microsoft';
import User from '../models/User.js';

// Configure Google OAuth (only if credentials are provided)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user exists with this Google ID
          let user = await User.findOne({ googleId: profile.id });

          if (user) {
            return done(null, user);
          }

          // Check if user exists with this email
          user = await User.findOne({ email: profile.emails[0].value });

          if (user) {
            // Update existing user with Google ID
            user.googleId = profile.id;
            await user.save();
            return done(null, user);
          }

          // Create new user
          user = new User({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            avatar: profile.photos[0].value,
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
  console.log('✅ Google OAuth configured');
} else {
  console.log('⚠️  Google OAuth not configured (missing credentials)');
}

// Configure Microsoft OAuth (only if credentials are provided)
if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
  passport.use(
    new MicrosoftStrategy(
      {
        clientID: process.env.MICROSOFT_CLIENT_ID,
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
        callbackURL: '/api/auth/microsoft/callback',
        tenant: process.env.MICROSOFT_TENANT_ID || 'common',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user exists with this Microsoft ID
          let user = await User.findOne({ microsoftId: profile.id });

          if (user) {
            return done(null, user);
          }

          // Check if user exists with this email
          if (profile.emails && profile.emails[0]) {
            user = await User.findOne({ email: profile.emails[0].value });

            if (user) {
              // Update existing user with Microsoft ID
              user.microsoftId = profile.id;
              await user.save();
              return done(null, user);
            }
          }

          // Create new user
          user = new User({
            name: profile.displayName,
            email: profile.emails && profile.emails[0] ? profile.emails[0].value : undefined,
            microsoftId: profile.id,
            avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : undefined,
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
  console.log('✅ Microsoft OAuth configured');
} else {
  console.log('⚠️  Microsoft OAuth not configured (missing credentials)');
}

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;

