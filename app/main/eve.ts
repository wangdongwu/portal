import { speechApi, TextListener } from 'orionos-eve-core';
import { Log } from './Log';

const l = new Log('eve');

/**
 * 文字转语音并播放, 返回的Promise结束代表播完
 * @param text
 */
export const playText = (text?: string): Promise<void> => {
    if (text != null && text !== '') {
        return new Promise<void>(resolve => {
            let listener = new TextListener();
            listener.setFinish(() => {
                listener.removeListener();
                l.log('finish playText', text);
                resolve();
            });
            l.log('start playText', text);
            speechApi.playText(listener.getId(), text);
        });
    } else {
        return Promise.resolve();
    }
};
