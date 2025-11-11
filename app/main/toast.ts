import { ToastAndroid } from 'react-native';

// Toast duration constants
export const duration = {
    SHORT:ToastAndroid.SHORT,
    LONG:ToastAndroid.LONG,
};

// Toast gravity constants
export const gravity = {
    TOP:ToastAndroid.TOP,
    BOTTOM:ToastAndroid.BOTTOM,
    CENTER:ToastAndroid.CENTER,
};

/**
 *  show toast
 * @param message 必须
 * @param duration 可选, 默认值: SHORT , 取值自 duration
 * @param gravity 可选, 默认值: CENTER , 取值自 gravity
 */
export const showToast = (message: string, duration?: number, gravity?: number) => {
    return ToastAndroid.showWithGravity(message, duration || ToastAndroid.SHORT, gravity || ToastAndroid.CENTER);
};
