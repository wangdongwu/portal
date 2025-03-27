import { Reports } from 'orionos-eve-core';
import { ReportStatus } from './ReportStatus';
import { FeatureInfo } from './FeatureInfo';

/**
 * ModuleChangeReportStatus
 */

export class ModuleChangeReportStatus {
    private mTaskInfo: ReportStatus;
    private mFeatureInfo: FeatureInfo;
    private mPreTaskName: string;
    private mCurTaskName: string;
    private static instance: ModuleChangeReportStatus = new ModuleChangeReportStatus();

    //public static getInstance(): DataCenterUtils {
    public static Instance(): ModuleChangeReportStatus {
        return this.instance;
    }

    private constructor() {
        this.mPreTaskName = '';
        this.mCurTaskName = '';
        this.mTaskInfo = new ReportStatus();
        this.mTaskInfo.event = 'status_module_change';
        this.mFeatureInfo = new FeatureInfo();
    }

    public setCurrentResult = (result: string): void => {
        this.mTaskInfo.currentResult = result;
    };

    public switchTask = (taskName: string): void => {
        console.log('switchTask:' + taskName);
        this.mCurTaskName = taskName;
        this.mTaskInfo.nextTaskname = this.mCurTaskName;
        this.mPreTaskName = this.mCurTaskName;

        if (this.mPreTaskName.length > 0) {
            let alis = this.mFeatureInfo.getAlias(this.mPreTaskName);
            let featureid = this.mFeatureInfo.getFeatureId(this.mPreTaskName);
            console.log('switchTask:' ,alis, featureid);
            if (typeof alis !== 'undefined') {
                this.mTaskInfo.nextTaskalias = alis;
                this.mTaskInfo.nextTaskname = alis;
            }
            if (typeof featureid !== 'undefined') {
                this.mTaskInfo.nextTaskfeatureId = featureid;
            }

            this.report();
            this.mTaskInfo.currentResult = 'task_finish';
        }
    };

    public report = (): void => {
        let object = this.mTaskInfo.toObject();
        console.log('ModuleChangeReportStatus:' + JSON.stringify(object));
        Reports.reportEWMsg(object);
    };
}
