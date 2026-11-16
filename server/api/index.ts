import { Router } from 'express';
import { tarotRouter } from './tarot';
import { chartRouter } from './chart';
import { oracleRouter } from './oracle';
import { crushRouter } from './crush';
import { authRouter } from './auth';
import { socialRouter } from './social';
import { autocompleteRouter } from './autocomplete';
import { tokenRouter } from './tokens';
import { winWinRouter } from './win-win';
import { chatRouter } from './chat';
import { notificationsRouter } from './notifications';
import { adOracleRouter } from './ad-oracle';
import { solanaRouter } from './solana';
import { storeRouter } from './store';
import { feedRouter } from './feed';

export const apiRouter = Router();

apiRouter.use("/tarot", tarotRouter);
apiRouter.use("/chart", chartRouter);
apiRouter.use("/oracle", oracleRouter);
apiRouter.use("/cosmos/crush", crushRouter);
apiRouter.use("/autocomplete", autocompleteRouter);
apiRouter.use("/tokens", tokenRouter);
apiRouter.use("/win-win", winWinRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/ad-oracle", adOracleRouter);
apiRouter.use("/solana", solanaRouter);
apiRouter.use("/store", storeRouter);
apiRouter.use("/feed", feedRouter);
apiRouter.use("/", authRouter); // maps /api/register and /api/profile
apiRouter.use("/", socialRouter); // maps /api/matches, /api/me, etc

apiRouter.use((req, res) => {
  res.status(404).json({ success: false, error: `API route not found: ${req.method} ${req.originalUrl}` });
});
