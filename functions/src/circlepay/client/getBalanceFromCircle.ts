import axios from 'axios';

import { externalRequestExecutor } from '../../util';
import { getCircleHeaders } from '../index';
import { circlePayApi } from '../../settings';
import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';


interface ICircleAmount {
  amount: string;
  currency: string;
}

interface ICircleBalance {
  data: {
    available: ICircleAmount[];
    unsettled: ICircleAmount[];
  }
}

export const getBalanceFromCircle = async (): Promise<ICircleBalance> => {
  const headers = await getCircleHeaders();

  return externalRequestExecutor<ICircleBalance>(async () => {
    return (await axios.get<ICircleBalance>(`${circlePayApi}/businessAccount/balances`, headers)).data;
  }, {
    errorCode: ERROR_CODES.CirclePayError,
    message: 'Failed getting balance from circle'
  });
}