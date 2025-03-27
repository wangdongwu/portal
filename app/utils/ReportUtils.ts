/*
 * Copyright (C) 2017 OrionStar Technology Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { Reports, PersonManager } from 'orionos-eve-core';

export class ReportUtils {


    /**
     * 上报时机：唤醒 人名上屏时
     * 埋点描述：统计是否戴口罩
     * */
    public static reportMaskDetection(
        mask: string
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_mask_detect',
            //  0 未带口罩
            //  0: normal 正常
            //  1: light 高光
            //  2: blur 模糊
            //  3: hide 遮挡
            mask: mask,

            //当前时间戳
            ctime: Date.now()
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
        });
    }

    /**
     * 上报时机：机器人移动到禁行线上、机器人移动到地图外
     * 埋点描述：弹窗提示埋点
     * */
    public static reportOutMapWarnStart(mode: number): void {
        Reports.reportMsg({

            /**
             *  触发方式
             *  1.机器人移动到禁行线上
             *  2.机器人移动到地图外
             */
            mode: mode,

            //埋点名称
            tableName: 'gb_warn_start',

            //当前时间戳
            ctime: Date.now()
        });
    }

    /**
     * 上报时机：机器人移动到正常区域、认为关闭弹窗
     * 埋点描述：弹窗消失埋点
     * */
    public static reportOutMapWarnEnd(mode: number, type: number): void {
        Reports.reportMsg({

            /**
             * 上一次 记录的 弹出原因
             */
            mode: mode,

            /**
             *  触发方式
             *  1.人工点击消失
             *  2.地图恢复消失
             */
            type: type,

            //埋点名称
            tableName: 'gb_warn_end',

            //当前时间戳
            ctime: Date.now()
        });
    }

    /**
     * 上报时机：切换语言时上报
     * 埋点描述：语言切换
     * */
    public static reportSwitchLanguage(mode: number, lang: string): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_lan_language',

            //切换方式
            //  1: 点击切换语言按钮
            action: 1,

            //是否切换了语语言
            //  1: 切换
            //  2: 未切换
            switch: mode,

            //切换的语言
            // eslint-disable-next-line @typescript-eslint/camelcase
            lan_language: lang,

            //当前时间戳
            ctime: Date.now()
        });
    }


    /**
     * 上报时机：被唤醒时，上报
     * 埋点描述：【唤醒】次数统计（客流）
     *
     * from 唤醒来源
     * 1.广告时唤醒
     * 2.非广告时唤醒
     * */
    public static reportWeakUp(
        mode: string,
        from: number
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_weakup',
            //唤醒方式
            //  1: 人脸唤醒
            //  2: 声音唤醒
            //  3: 触摸唤醒
            //  4: 其他
            mode: mode,

            //唤醒来源
            from: from,

            //当前时间戳
            ctime: Date.now()
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
        });
    }

    /**
     * 上报时机：预唤醒时，上报
     * 埋点描述：【预唤醒】次数统计（客流）
     * */
    public static reportPreWeakUp(mode: string, text: string, type: string): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_weakup_advanc',
            //唤醒方式
            //  1: 人脸唤醒
            //  2: 其他
            mode: mode,
            //当前时间戳
            ctime: Date.now(),
            //播报的tts文本
            text: text,
            //首页提示卡片类型，1-气泡，2-卡片，3-精简
            // eslint-disable-next-line @typescript-eslint/camelcase
            bubble_type: type
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
        });
    }

    /**
     * 上报时机：唤醒结束时上报
     * 埋点描述：唤醒时长
     * */
    public static reportWakeUpDuration(
        startTime: number,
        personId: string,
        name: string,
        gender: string,
        age: string,
        ctime: number
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_person_duration',
            //开始唤醒时间：
            // eslint-disable-next-line @typescript-eslint/camelcase
            start_time: startTime,
            //用户的person_id，没有时上报空
            // eslint-disable-next-line @typescript-eslint/camelcase
            person_id: personId,
            //用户的名字，没有时上报空
            name: name,
            //性别 没有时上报空
            gender: gender,
            //年龄 没有时上报空
            age: age,
            //当前时间戳(注意去掉5000ms，人脸丢失5s退出唤醒。)
            ctime: ctime
        });
    }

    /**
     * 上报时机：预约码校验通过后 上报
     * 埋点描述：【访客接待】开始
     * */
    public static reportReceptionStart(
        mode: number,
        personId: string,
        name: string,
        groupSize: number,
        intent: string,
        registerName: string
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_reception_start',
            //任务触发方式：
            // 1 - 语音
            // 2 - query by text
            // 3 - 屏幕点击
            mode: mode,
            //用户的person_id，没有时上报空
            // eslint-disable-next-line @typescript-eslint/camelcase
            person_id: personId,
            //用户的名字，没有时上报空
            name: name,
            //当前时间戳
            ctime: Date.now(),
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
            //访客人数
            // eslint-disable-next-line @typescript-eslint/camelcase
            group_size: groupSize,
            //访客任务名称或目的
            intent: intent,
            //访客邀约时的名称
            // eslint-disable-next-line @typescript-eslint/camelcase
            register_name: registerName
        });
    }

    public static reportPraiseForChat = (
        userText: string,
        answerText: string,
        sid: string,
        use: boolean,
        useless: boolean,
        uselessType: number): void => {
        Reports.reportMsg({
            tableName: 'gb_feedback',
            // eslint-disable-next-line @typescript-eslint/camelcase
            user_text: userText,
            // eslint-disable-next-line @typescript-eslint/camelcase
            answer_text: answerText,
            sid: sid,
            use: use ? 1 : 2, //1.点击 2未点击
            useless: useless ? 1 : 2, //1点击反馈成功 2未点击
            // eslint-disable-next-line @typescript-eslint/camelcase
            useless_type: uselessType, //1打非所问 2回答了没帮助 3内容无聊 4其他
            ctime: Date.now()
        });
    };

    public static reportTTSPos = (text: string, pos: number): void => {
        Reports.reportMsg({
            tableName: 'gb_tts_pos',
            //tts播报的文本
            text: text,
            //位置类型 1-欢迎语 2-沉默推荐 3-问答页对话播报 4-任务退出-轻应用 5-任务退出-跳舞
            pos: pos,
            ctime: Date.now()
        });
    };


    public static reportQueryPos = (page: number): void => {
        Reports.reportMsg({
            tableName: 'gb_page_switch',
            //上报当前页面位置 1-首页 2-问答页
            page: page,
            ctime: Date.now()
        });
    };

    /**
     * 上报时机：访客接待完成时 上报
     * 埋点描述：【访客接待】完成
     * */
    public static reportReception(receptionFinish: ReceptionFinish): void {
        Reports.reportMsg(receptionFinish);
    }

    /**
     * 上报时机：问路判断完，进入不同逻辑时.
     * 埋点描述：【问路】结果
     * */
    public static reportAskwayResult(askwayResult: AskwayResult): void {
        Reports.reportMsg(askwayResult);
    }

    /**
     * 上报时机： 收到引领指令时
     * 埋点描述：【引领】开始
     * */
    public static reportLeadingStart(leadingStart: LeadingStart): void {
        Reports.reportMsg(leadingStart);
    }

    /**
     * 上报时机： 引领任务完成时 (回到接待点)
     * 埋点描述：【引领】完成
     * */
    public static reportLeadingFinish(leadingFinish: LeadingFinish): void {
        Reports.reportMsg(leadingFinish);
    }

    /**
     * 上报时机: 引领任务中断时
     * 埋点描述:【引领】退出/中断
     * */
    public static reportLeadingQuit(leadingQuit: LeadingQuit): void {
        Reports.reportMsg(leadingQuit);
    }

    /**
     * 人脸识别-在服务器返回识别结果之后
     * @param personId
     * @param name
     * @param gender
     * @param age
     * @param num
     */
    public static reportFaceResult(
        personId: string,
        name: string = '',
        gender: string = '',
        age: string = '',
        num: number
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_face_result',
            // eslint-disable-next-line @typescript-eslint/camelcase
            person_id: personId ? personId : '',
            //
            name: name,
            //
            gender: gender,
            //
            age: age ? age : '',
            //
            num: num,
            //当前时间戳
            ctime: Date.now()
        });
        console.log('ReportUtils:reportFaceResult called.');
    }

    /**
     * 注册时说“我叫XXX”触发
     */
    public static registerAndRegister(registerAndRegister: RegisterAndRegister): void {
        Reports.reportMsg(registerAndRegister);
    }

    /**
     * 语音“你认识我吗”触发
     */
    public static registerAndAsk(registerAndAsk: RegisterAndAsk): void {
        Reports.reportMsg(registerAndAsk);
    }

    /**
     * 观看广告的埋点
     */
    public static reportAdvertView(reportAdvert: AdvertView): void {
        Reports.reportMsg(reportAdvert);
    }

    /**
     * 充电任务触发
     */
    public static reportCharging(reportCharging: Charging): void {
        Reports.reportMsg(reportCharging);
    }

    /**
     * 回充点触发
     */
    public static reportChargePoint(reChargePoint: RechargePoint): void {
        Reports.reportMsg(reChargePoint);
    }

    /**
     * 回充结果
     */
    public static reportChargeResult(reChargeResult: RechargeResult): void {
        Reports.reportMsg(reChargeResult);
    }

    /**
     * 上报时机： 收到跳舞指令时
     * 埋点描述：【跳舞】开始
     * */
    public static reportDanceStart(danceStart: DanceStart): void {
        Reports.reportMsg(danceStart);
    }

    /**
     * 上报时机： 跳舞完成
     * 埋点描述：【跳舞】结束
     * */
    public static reportDanceFinish(danceFinish: DanceFinish): void {
        Reports.reportMsg(danceFinish);
    }

    /**
     * 上报时机： 开始导览
     * 埋点描述：【导览】开始
     * */
    public static reportGuideStart(guideStart: GuideStart): void {
        Reports.reportMsg(guideStart);
    }

    /**
     * 上报时机： 导览完成
     * 埋点描述：最后一站讲解完成;回接待点时
     * */
    public static reportGuideFinish(guideFinish: GuideFinish): void {
        Reports.reportMsg(guideFinish);
    }

    /**
     * 上报时机： 导览退出/中断
     * 埋点描述： 导览任务中断时
     * */
    public static reportGuideQuit(guideQuit: GuideQuit): void {
        Reports.reportMsg(guideQuit);
    }

    /**
     * 上报时机： 导览站点统计
     * 埋点描述： 离开当前站点或退出导览时上报
     * */
    public static reportGuideStation(guideStation: GuideStation): void {
        Reports.reportMsg(guideStation);
    }

    /**
     * 上报时机： 导览交互操作统计
     * 埋点描述： 导览过程中用户和豹小秘交互时上报
     * */
    public static reportGuideAction(guideAction: GuideAction): void {
        Reports.reportMsg(guideAction);
    }

    /**
     * 上报时机：RN巡逻开始
     * 埋点描述：【巡逻】开始
     */
    public static reportCruiseStart(
        mode: number,
        patrolId: string
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_patrol_start',
            //任务触发方式：
            // 1 - 语音
            // 2 - query by text
            // 3 - 屏幕点击
            mode: mode,
            //巡逻id，没有时上报空
            // eslint-disable-next-line @typescript-eslint/camelcase
            patrol_id: patrolId,
            //当前时间戳
            ctime: Date.now()
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
        });
    }

    /**
     * 上报时机：RN巡逻结束
     * 埋点描述：【巡逻】开始
     */
    public static reportCruisefinish(
        mode: number
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_patrol_finish',
            //任务触发方式：
            // 1 - 语音
            // 2 - query by text
            // 3 - 屏幕点击
            mode: mode,
            //当前时间戳
            ctime: Date.now()
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
        });
    }

    public static reportCruiseQuit(
        mode: number
    ): void {
        Reports.reportMsg({
            //埋点名称
            tableName: 'gb_patrol_quit',
            //任务触发方式：
            // 1 - 语音
            // 2 - query by text
            // 3 - 屏幕点击
            mode: mode,
            //当前时间戳
            ctime: Date.now()
            //唤醒ID (底层逻辑自动添加)
            // wakeup_id: wakeup_id
            // eslint-disable-next-line @typescript-eslint/camelcase
            // start_time: startTime
        });
    }

}

export class LeadingFinish {
    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    public constructor(
        //用户的person_id，没有时上报空
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        //用户的名字，没有时上报空
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string = '',
        //目的地
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public destination: string = '',
        //每个引领任务上报时的唯一ID
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string = '',
        //唤醒ID (底层逻辑自动添加)
        // wakeup_id: wakeup_id
        //引领开始时间
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public start_time: number,
        //埋点名称
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public tableName: string = 'gb_leading_finish',
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}

export class LeadingStart {
    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    public constructor(
        //用户的person_id，没有时上报空
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string,
        //用户的名字，没有时上报空
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        //目的地
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public destination: string,
        //触发方式：
        // 1 - 语音
        // 2 - query by text
        // 3 - 屏幕点击
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        //每个引领任务上报时的唯一ID
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string,
        //唤醒ID (底层逻辑自动添加)
        // wakeup_id: wakeup_id

        //触发场景：
        // 0 - 其他
        // 1 - 问路
        // 2 - 指路(引领确认卡片)
        // 3 - 访客接待
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public from1: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now(),
        //埋点名称
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public tableName = 'gb_leading_start',
        //无效字段
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public from = ''
    ) {
    }
}

/**
 * 接待完成上报信息
 */
export class ReceptionFinish {
    //埋点名称
    public readonly tableName = 'gb_reception';

    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    public constructor(
        //用户注册名称
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public register_name: string,
        //注册的手机号
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public register_tel: number,
        //注册的类型
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public register_type: string,
        //进入输入验证码的时间戳
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public enter_time: number,
        //进入确定时间戳
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public confirm_time: number,
        //进入拍照的时间戳
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public take_picture_time: number,
        //进入引领确定的
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public get_guide_time: number,
        //完成的时间戳
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public complete_time: number,
        //是否需要引领
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public guide_or_not: string,
        //访客的意图
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public intent: string
    ) {
    }
}

export class AskwayResult {
    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    public constructor(
        //用户的person_id，没有时上报空
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        //用户的名字，没有时上报空
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string = '',
        //目的地
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public destination: string = '',
        //触发方式：
        // 1 - 语音
        // 2 - query by text
        // 3 - 屏幕点击
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        //问路结果：
        // 1 - 直接引领
        // 2 - 指路&引领（进入引领确认的卡片）
        // 3 - 展示图片（进入引领确认的卡片）
        // 4 - 指路（只展示卡片，不能引领）
        // 5 - 没找到，展示地点列表
        // 6 - 找到多个地点，展示列表
        // 7 - 无地点，提示设置
        // 8 - 首页"问路"技能，展示地点列表
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public result: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now(),
        //埋点名称
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public tableName = 'gb_askway_result' //唤醒ID (底层逻辑自动添加)
    ) // wakeup_id: wakeup_id
    {
    }
}

export class LeadingQuit {
    public constructor(
        //用户的person_id，没有时上报空
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        //用户的名字，没有时上报空
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string = '',
        //目的地
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public destination: string = '',
        //每个引领任务上报时的唯一ID
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string = '',
        //退出原因：
        // 1 - 屏幕点击退出
        // 2 - 语音退出
        // *************以下V4.4新增*************
        // 3 - 未定位(任务开始前)
        // 4 - 重定位失败(任务开始后)
        // 5 - 目的地不可达
        // 6 - 被高优先级事件中断
        // 急停、ota强升、回充、远程控制
        // 7 - 其他(有没有底层返回的err_code)
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        //引领开始时的时间戳
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public start_time: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now(),
        //埋点名称
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public tableName = 'gb_leading_quit'
    ) {
    }
}

export class WakeupAdvanc {
    public constructor(
        //用户的person_id，没有时上报空
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        //用户的名字，没有时上报空
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string = '',
        //目的地
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public destination: string = '',
        //每个引领任务上报时的唯一ID
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string = '',
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now(),
        //退出原因：
        // 1 - 屏幕点击退出
        // 2 - 语音退出
        // *************以下V4.4新增*************
        // 3 - 未定位(任务开始前)
        // 4 - 重定位失败(任务开始后)
        // 5 - 目的地不可达
        // 6 - 被高优先级事件中断
        // 急停、ota强升、回充、远程控制
        // 7 - 其他(有没有底层返回的err_code)
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        //唤醒ID
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public wakeup_id: string,
        //引领开始时的时间戳
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public start_time: string
    ) {
    }
}

export class PersonDuration {
    public static personId: string = '';
    public static userName: string = '';
    public static gender: string = '';
    public static age: string = '';
    public static startTime: number = 0;

    public static log(): void {
        console.log(
            'PersonDuration[personId=' +
            this.personId +
            ', userName=' +
            this.userName +
            ', gender=' +
            this.gender +
            ', age=' +
            this.age +
            ', startTime=' +
            this.startTime +
            ']'
        );
    }

    public static clear(): void {
        this.personId = '';
        this.userName = '';
        this.gender = '';
        this.age = '';
        this.startTime = 0;
    }
}

export class LastPerson {
    private static isWakeUp: boolean = false;

    public static getLastPersonId(): Promise<string> {
        return new Promise<string>(resolve => {
            PersonManager.getLastPersonId().then((id: string): void => {
                if (id === null) {
                    LastPerson.isWakeUp = true;
                    resolve(PersonDuration.personId);
                } else {
                    LastPerson.isWakeUp = false;
                    resolve(id);
                }
            }).catch((): void => {
                LastPerson.isWakeUp = true;
                resolve(PersonDuration.personId);
            });
        });
    }

    public static getLastPersonName(): Promise<string> {
        if (LastPerson.isWakeUp) {
            return new Promise<string>(resolve => {
                resolve(PersonDuration.userName);
            });
        } else {
        }
        return new Promise<string>(resolve => {
            PersonManager.getLastPersonName().then((name: string): void => {
                resolve(name);
            }).catch((): void => {
                resolve('');
            });
        });

    }
}

export class RegisterAndRegister {
    //埋点名称
    public readonly tableName = 'gb_registe';

    public constructor(
        //1: 成功  2: 失败
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public Result: number,
        //用1: 超时  2: 质量不佳   3: 其它
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public reason: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}

export class RegisterAndAsk {
    //埋点名称
    public readonly tableName = 'gb_discern';

    public constructor(
        //1: 成功  2: 失败
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public Result: number,
        //用1: 超时  2: 质量不佳   3: 其它
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public reason: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}


export class AdvertView {
    //埋点名称
    public readonly tableName = 'gb_advertising_view';

    public constructor(
        // advert num
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ad_num: number,
        // person num
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public p_num: number,
        // person id
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string,
        // see advert time
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public duration: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}

export class Charging {
    //埋点名称
    public readonly tableName = 'gb_charging';

    public constructor(
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public occur: number,
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public eq: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}

export class RechargePoint {
    //埋点名称
    public readonly tableName = 'gb_recharge_point';

    public constructor(
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public result: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}

export class RechargeResult {
    //埋点名称
    public readonly tableName = 'gb_recharge_result';

    public constructor(
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public result: number,
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public which: number,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
    ) {
    }
}

export class DanceStart {
    public tableName = 'gb_dance';

    public constructor(
        //触发方式：
        // 1 - 语音
        // 2 - query by text
        // 3 - 屏幕点击
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        //用户的person_id，没有时上报空
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        //用户的名字，没有时上报空
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
        //唤醒ID (底层逻辑自动添加)
        // wakeup_id: wakeup_id
    ) {
    }
}

export class DanceFinish {
    public constructor(
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public tableName = 'gb_dance_finish',
        //埋点生成时的时间戳
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime = Date.now()
        //唤醒ID (底层逻辑自动添加)
        // wakeup_id: wakeup_id

    ) {
    }
}

export class GuideStart {

    public readonly tableName = 'gb_guide';

    public constructor(
        //触发方式
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        /**
         * 导览的路线名称，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public line_name: string,
        /**
         * 每个线路总共多少站
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public num: number,
        /**
         * 导览起始点
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public from: string,
        /**
         * 开始站点的名称
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public station_name: string,
        /**
         * 开始站点是第几站
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public which: string,
        /**
         * 用户的person_id，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        /**
         * 用户的名字，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        /**
         * 每个任务上报时的唯一ID
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string,
        /**
         * 导览开始时间戳
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime: number
    ) {
    }

    public toString = (): void => {
        console.log('GuideViewModel',
            `report GuideStart [mode: ${this.mode} , 
        line_name: ${this.line_name} ,
        num: ${this.num} ,
        from: ${this.from} ,
        station_name: ${this.station_name} ,
        which: ${this.which} ,
        person_id: ${this.person_id} ,
        name: ${this.name} ,
        link_id : ${this.link_id} ,
        ctime: ${this.ctime}]`);
    };
}

export class GuideFinish {
    public readonly tableName = 'gb_guide_finish';

    public constructor(
        /**
         * 导览的路线名称，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public line_name: string,
        /**
         * 每个任务上报时的唯一ID
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string,
        /**
         * 埋点生成时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime: number,
        /**
         * 用户的person_id，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        /**
         * 用户的名字，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        /**
         * 导览开始时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public start_time: number
    ) {
    }

    public toString = (): void => {
        console.log('GuideViewModel',
            `report GuideFinish [line_name: ${this.line_name} ,
        start_time: ${this.start_time} ,
        person_id: ${this.person_id} ,
        name: ${this.name} ,
        link_id : ${this.link_id} ,
        ctime: ${this.ctime}]`);
    };
}

export class GuideQuit {
    public readonly tableName = 'gb_guide_quit';

    public constructor(
        /**
         * 导览开始时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public start_time: number,
        /**
         * 导览的路线名称，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public line_name: string,
        /**
         * 导览退出原因
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        /**
         * 每个任务上报时的唯一ID
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string,
        /**
         * 用户的person_id，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public person_id: string = '',
        /**
         * 用户的名字，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        /**
         * 埋点生成时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime: number
    ) {
    }

    public toString = (): void => {
        console.log('GuideViewModel',
            `report GuideQuit [line_name: ${this.line_name} ,
        start_time: ${this.start_time} ,
        mode: ${this.mode} ,
        person_id: ${this.person_id} ,
        name: ${this.name} ,
        link_id : ${this.link_id} ,
        ctime: ${this.ctime}]`);
    };
}

export class GuideAction {
    public readonly tableName = 'gb_guide_action';

    public constructor(
        /**
         * 导览的路线名称，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public line_name: string,
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        /**
         * 每个线路总共多少站
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public num: number,
        /**
         * 当前站点
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public which: number,
        /**
         * 导览交互触发方式
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public mode: number,
        /**
         * 导览交互ACTION
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public action: number,
        /**
         * 导览交互触发场景(1.站点;2.途中)
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public scene: number,
        /**
         * 每个任务上报时的唯一ID
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string,
        /**
         * 埋点生成时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime: number
    ) {
    }

    public toString = (): void => {
        console.log('GuideViewModel',
            `report GuideAction [line_name: ${this.line_name} ,
        name: ${this.name} ,
        mode: ${this.mode} ,
        which: ${this.which} ,
        action: ${this.action} ,
        scene: ${this.scene} ,
        link_id : ${this.link_id} ,
        ctime: ${this.ctime} ,
        num: ${this.num}]`);
    };
}

export class GuideStation {
    public readonly tableName = 'gb_guide_station';

    public constructor(
        /**
         * 导览的路线名称，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public line_name: string,
        /**
         * 每个线路总共多少站
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public num: number,
        /**
         * 用户的名字，没有时上报空
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public name: string,
        /**
         * 当前站点第几站
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public which: number,
        /**
         * 每个任务上报时的唯一ID
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public link_id: string,
        /**
         * 上个站点离开时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public prev_time: number,
        /**
         * 点击提问按钮的时间戳(只记1次)
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ask_time: number,
        /**
         * 到达当前站点时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public arrive_time: number,
        /**
         * 讲解完成的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/camelcase
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public intro_time: number,
        /**
         * 埋点生成时的时间戳
         */
        // eslint-disable-next-line @typescript-eslint/no-parameter-properties
        public ctime: number
    ) {
    }

    public toString = (): void => {
        console.log('GuideViewModel',
            `report GuideStation [line_name: ${this.line_name} ,
        name: ${this.name} ,
        prev_time: ${this.prev_time} ,
        which: ${this.which} ,
        ask_time: ${this.ask_time} ,
        arrive_time: ${this.arrive_time} ,
        intro_time: ${this.intro_time} ,
        link_id : ${this.link_id} ,
        ctime: ${this.ctime} ,
        num: ${this.num}]`);
    };

}

