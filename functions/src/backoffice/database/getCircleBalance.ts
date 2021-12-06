import axios from 'axios';

import { ICircleBalancePayload } from '../../shared/interfaces/ICircleBalancePayload';
import { circlePayApi } from '../../settings';
import { externalRequestExecutor } from '../../util';
import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';
import { getCircleHeaders } from '../../circlepay/index';

export const getCircleBalance = async(): Promise<any> => {
  const headers = await getCircleHeaders();

  return await externalRequestExecutor(
    async () => {
      return await axios.get<ICircleBalancePayload>(`${circlePayApi}/balances`, headers);
    },
    {
      errorCode: ERROR_CODES.CirclePayError,
      userMessage: 'Call to CirclePay failed. Please try again later and if the issue persist contact us.',
    }
  );
};
