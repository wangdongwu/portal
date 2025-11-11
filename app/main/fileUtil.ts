import RNFS from 'react-native-fs';
import { Log } from './Log';

const l = new Log('fileUtil');

export const removeFile = async (filePath: string) => {
    try {
        const exist = await RNFS.exists(filePath);
        if (exist) {
            await RNFS.unlink(filePath);
        }
    } catch (error) {
        l.log(`删除文件 ${filePath} 出错:`, error);
        return null;
    }
};

/**
 * 读取本次磁盘文件内容并转为base64
 * @param filePath 本次磁盘文件路径
 * @param deleteAfterRead 是否在读取完成后,删除文件, 默认:false不删;
 */
export const readFileAndConvertToBase64 = async (filePath: string, deleteAfterRead?: boolean) => {
    try {
        // const filePath = '/storage/emulated/0/robot/cache/photo821/photo_20241128_152210_573.jpg';
        const fileContent = await RNFS.readFile(filePath, 'base64');
        if (deleteAfterRead) {
            removeFile(filePath);
        }
        return fileContent;
    } catch (error) {
        l.log(`读取文件 ${filePath} 出错:`, error);
        return null;
    }
};

/*
常量值抓包实例值如下:

RNFS.CachesDirectoryPath /data/user/0/com.ainirobot.moduleapp/cache
RNFS.DocumentDirectoryPath /data/user/0/com.ainirobot.moduleapp/files
RNFS.ExternalDirectoryPath /storage/emulated/0/Android/data/com.ainirobot.moduleapp/files
RNFS.PicturesDirectoryPath /storage/emulated/0/Pictures
RNFS.ExternalCachesDirectoryPath /storage/emulated/0/Android/data/com.ainirobot.moduleapp/cache
RNFS.ExternalStorageDirectoryPath /storage/emulated/0
RNFS.LibraryDirectoryPath undefined
RNFS.MainBundlePath undefined
RNFS.TemporaryDirectoryPath /data/user/0/com.ainirobot.moduleapp/cache
*/
