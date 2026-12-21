import { get, json, text, type Backend } from '../../../../backend/types';
import ConvertHandler from './controllers/convertHandler';

/** GET /api/convert?input=10L -> { initNum, initUnit, returnNum, returnUnit, string } */
export function createBackend(): Backend {
  const convertHandler = new ConvertHandler();
  return {
    routes: [
      get('/api/convert', req => {
        const input = req.query.input as string;
        const initNum = convertHandler.getNum(input);
        const initUnit = convertHandler.getUnit(input);
        // Handling invalid query
        if (initUnit === 'invalid unit' && initNum === 'invalid number') {
          return text('invalid number and unit', 400);
        } else if (initNum === 'invalid number') {
          return text(initNum, 400);
        } else if (initUnit === 'invalid unit') {
          return text(initUnit, 400);
        }
        const returnNum = convertHandler.convert(initNum, initUnit);
        const returnUnit = convertHandler.getReturnUnit(initUnit);
        const string = convertHandler.getString(initNum, initUnit, returnNum, returnUnit);

        return json({ initNum, initUnit, returnNum, returnUnit, string });
      }),
    ],
  };
}
