import { Like } from 'typeorm';
import { parseBoolean } from './validation/parse-util';

export function buildFilterOptions(data: any, columns?: string[]) {
    const searchColumns = data.searchColumns?.length ? data.searchColumns : columns?.length ? columns : [];
    const searchFilter = data.pattern?.trim().length
        ? searchColumns.map((column: string) => ({
              [column]: Like(`%${data.pattern}%`),
          }))
        : [];
    // const searchFilter = data.pattern?.trim().length
    //     ? data.searchColumns?.length
    //         ? data.searchColumns.reduce((obj: any, column: string) => {
    //               obj[column] = Like(`%${data.pattern}%`);
    //               return obj;
    //           }, {})
    //         : columns
    //         ? columns.reduce((obj: any, column: string) => {
    //               obj[column] = Like(`%${data.pattern}%`);
    //               return obj;
    //           }, {})
    //         : []
    //     : [];

    const whereFilter = { where: searchFilter };

    const orderFilter = data.orderColumn?.trim().length
        ? { order: { [data.orderColumn]: (typeof data.isAscOrder === 'boolean' ? data.isAscOrder : parseBoolean(data.isAscOrder)) ? 'ASC' : 'DESC' } }
        : {};

    const takeFilter = data.count ? { take: Number(data.count) } : {};

    const skipFilter = data.page ? (data.count ? { skip: (data.page - 1) * data.count } : {}) : {};

    return {
        ...whereFilter,
        ...orderFilter,
        ...takeFilter,
        ...skipFilter,
    };
}
