require('dotenv').config();
import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';

const JWT_SECRET = process.env.JWT_SECRET || '';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET não configurado');
}

// Função para extrair JWT do cookie ou do header Authorization
const cookieExtractor = (req: any) => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies.jwt;
  }
  return token;
};

// Estratégia que tenta primeiro o cookie, depois o header Authorization
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      secretOrKey: JWT_SECRET,
    },
    async (payload, done) => {
      try {
        return done(null, payload);
      } catch (err) {
        return done(err, false);
      }
    }
  )
);

export default passport;
