/**
 * 字符串工具类
 */
export class StringUtil {
    /**
     *
     * @param format 支持format %d 和 %s
     * @param objs
     */
    public static getString(format: string, ...objs: any) {
        for (let i = 0; i < objs.length; i++) {
            let item = objs[i];
            if (typeof item === 'number') {
                format = format.replace('%d', String(item));
            } else if (typeof item === 'string') {
                format = format.replace('%s', item);
            }
        }

        return format;
    }

    public static isEmpty(str?: string): boolean {
        return !str;
    }
}
