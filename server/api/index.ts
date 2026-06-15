import { Router } from 'express';
import { tarotRouter } from './tarot';
import { chartRouter } from './chart';
import { oracleRouter } from './oracle';
import { crushRouter } from './crush';
import { authRouter } from './auth';
import { socialRouter } from './social';
import { autocompleteRouter } from './autocomplete';
import { tokenRouter } from './tokens';

export const apiRouter = Router();

apiRouter.use("/tarot", tarotRouter);
apiRouter.use("/chart", chartRouter);
apiRouter.use("/oracle", oracleRouter);
apiRouter.use("/cosmos/crush", crushRouter);
apiRouter.use("/autocomplete", autocompleteRouter);
apiRouter.use("/tokens", tokenRouter);
apiRouter.use("/", authRouter); // maps /api/register and /api/profile
apiRouter.use("/", socialRouter); // maps /api/matches, /api/me, etc
