import { commonRouter } from '../../util';
import { createUser, updateUser, deleteUser } from '../controllers';

const usersRouter = commonRouter();

usersRouter.post('/create', createUser);
usersRouter.put('/update', updateUser);
usersRouter.delete('/delete/:userID', deleteUser);

export { usersRouter };

