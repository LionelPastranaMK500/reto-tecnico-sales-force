import { LightningElement, api, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { createRecord } from 'lightning/uiRecordApi';
import getEngagementSummary from '@salesforce/apex/EngagementController.getEngagementSummary';
import getActivityMetrics from '@salesforce/apex/EngagementController.getActivityMetrics';

export default class EngagementSummary extends LightningElement {
    // Expose this property so the record page can pass the ID to our component
    @api recordId;

    @track engagementData;
    @track metricsData = { completedTasks: 0, upcomingEvents: 0 };
    @track error;
    isLoading = true;
    engagementName = '';

    // 1. Fetch Engagement and Opportunity Amount
    @wire(getEngagementSummary, { engagementId: '$recordId' })
    wiredSummary({ error, data }) {
        if (data) {
            this.engagementName = data.Name;
            this.engagementData = {
                opportunityAmount: data.Related_Opportunity__r ? data.Related_Opportunity__r.Amount : 0
            };
            this.error = undefined;
            this.checkLoading();
        } else if (error) {
            this.error = error.body ? error.body.message : 'Error fetching summary';
            this.engagementData = undefined;
            this.checkLoading();
        }
    }

    // 2. Fetch Tasks and Events count
    @wire(getActivityMetrics, { engagementId: '$recordId' })
    wiredMetrics({ error, data }) {
        if (data) {
            this.metricsData = data;
            this.error = undefined;
            this.checkLoading();
        } else if (error) {
            this.error = error.body ? error.body.message : 'Error fetching metrics';
            this.checkLoading();
        }
    }

    checkLoading() {
        // Simple loading toggle
        this.isLoading = false;
    }

    // 3. Handle Create Task Button Click
    handleCreateTask() {
        this.isLoading = true;

        // Calculate tomorrow's date
        let tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        let isoDate = tomorrow.toISOString().split('T')[0];

        // Prepare the fields for the new Task
        const fields = {
            Subject: 'Follow-up on ' + (this.engagementName || 'Engagement'),
            ActivityDate: isoDate,
            WhatId: this.recordId
        };

        // Standard Lightning Data Service method to create a record (No Apex needed here!)
        const recordInput = { apiName: 'Task', fields };
        
        createRecord(recordInput)
            .then(task => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Follow-up Task created successfully',
                        variant: 'success',
                    }),
                );
                this.isLoading = false;
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error creating task',
                        message: error.body ? error.body.message : error.message,
                        variant: 'error',
                    }),
                );
                this.isLoading = false;
            });
    }
}
