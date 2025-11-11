/**
 * 解析json字符串, 本方法永不报错 ,如果解析失败,则不抛异常并返回默认值
 * @param input 入参任意, 可以容错
 * @param defaultVal 默认空对象
 */
export const parseJsonObj = (input: any, defaultVal: Record<any, any> = {}): Record<any, any> => {
    let ret: Record<any, any> = defaultVal;
    if (input && typeof input === 'string') {
        try {
            ret = JSON.parse(input) || defaultVal;
        } catch (error) {
            // console.warn('parseJsonObj error ==>', { input, error });
        }
    }
    return ret || defaultVal;
};

/**
 * URL 参数拼接
 * @param url 原URL/ URI
 * @param query 附加参数键值对
 * @param skipExistKeys 默认:true,是否检查已有属性; 如果置为true,则已有属性存在时,跳过拼接对应属性; 如果置为false,则直接拼接(可能会产生多个同名属性问题)
 */
export const buildUrlParams = (url: string, query: Record<string, any> = {}, skipExistKeys = true): string => {
    let ret = url;
    for (const k in query) {
        const v = query[k] == null ? '' : query[k];
        if (skipExistKeys && (ret.indexOf(`?${k}=`) > -1 || ret.indexOf(`&${k}=`) > -1)) {
            // 跳过拼接该属性
        } else {
            ret += `${ret.indexOf('?') > -1 ? '&' : '?'}${k}=${encodeURIComponent(v)}`;
        }
    }
    return ret;
};
