import { RobotApi } from 'orionos-eve-core'

export enum SceneType{
    RIDE = 'ride',
    EXIT_LIGHT_APP = 'exit_light_app',
    EXIT_GUIDE = 'exit_guide',
    EXIT_VIDEO_PLAY = 'exit_video_play',
    EXIT_DANCE = 'exit_dance',
    GUIDE = 'guide',
    CALENDAR = 'calendar',
    WEATHER = 'weather',
    VIDEO = 'video',
    MAINPAGE = 'mainPage',
    DANCE = 'dance',
    WEB = 'web',
    QUERY_LOCATIONS = 'query_locations',
    TTS_TAIL = 'tts_tail'
}

export enum SceneOpt {
    SHOW = 'show',
    HIT = 'hit',
    CONVERSION = 'conversion'
}

class ReportData {
    private items: [Item];
    // eslint-disable-next-line @typescript-eslint/camelcase
    private scene_opt: string;
    // eslint-disable-next-line @typescript-eslint/camelcase
    private scene_type: string;


    public constructor(items: [Item], sceneOpt: string, sceneType: string) {
        this.items = items;
        // eslint-disable-next-line @typescript-eslint/camelcase
        this.scene_opt = sceneOpt;
        // eslint-disable-next-line @typescript-eslint/camelcase
        this.scene_type = sceneType;
    }
}

export class Item {
    private uuid: string;
    private text: string;


    public constructor(uuid: string, text: string) {
        this.uuid = uuid;
        this.text = text;
    }
}

/**
 * 上报给接待后台
 */
export default class BsReportManager{

    public static _reportItemData = (uuid: string, text: string, opt: SceneOpt, type: string): void => {
        let data = new Item(uuid, text);
        BsReportManager._reportData([data], opt, type);
    };

    public static _reportEndOfSpeechData = (uuid: string, answerText: string): void => {
        let data = new Item(uuid, answerText);
        BsReportManager._reportData([data], SceneOpt.SHOW, SceneType.TTS_TAIL);
    };

    public static _reportData = (items: [Item], sceneOpt: string, sceneType: string): void => {
        let reportData = new ReportData(items, sceneOpt, sceneType);
        let jsonParams = JSON.stringify(reportData);
        console.log('BsReportManager', jsonParams);
        RobotApi.skillDataReport(jsonParams);
    };

    public static _reportRideData = (uuid: string, text: string): void =>{
        let data = new Item(uuid, text);
        BsReportManager._reportData([data], SceneOpt.SHOW, SceneType.RIDE);
    }
}


