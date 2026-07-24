public with sharing class EngagementController {
    
    // Wrapper class to hold our two metrics together (Tasks and Events count)
    public class ActivityMetrics {
        @AuraEnabled public Integer completedTasks;
        @AuraEnabled public Integer upcomingEvents;
        
        public ActivityMetrics(Integer tasks, Integer events) {
            this.completedTasks = tasks;
            this.upcomingEvents = events;
        }
    }

    // Method 1: Fetch the Engagement and its related Opportunity Amount
    @AuraEnabled(cacheable=true)
    public static Engagement__c getEngagementSummary(Id engagementId) {
        return [
            SELECT Id, Name, Related_Opportunity__r.Name, Related_Opportunity__r.Amount
            FROM Engagement__c
            WHERE Id = :engagementId
            WITH USER_MODE
            LIMIT 1
        ];
    }

    // Method 2: Fetch the counts of Tasks and Events
    @AuraEnabled(cacheable=true)
    public static ActivityMetrics getActivityMetrics(Id engagementId) {
        
        // Query 1: Count of closed Tasks related to this Engagement
        Integer taskCount = [
            SELECT COUNT() 
            FROM Task 
            WHERE WhatId = :engagementId AND IsClosed = true
        ];
        
        // Query 2: Count of upcoming Events related to this Engagement
        Integer eventCount = [
            SELECT COUNT() 
            FROM Event 
            WHERE WhatId = :engagementId AND StartDateTime > :Datetime.now()
        ];
        
        return new ActivityMetrics(taskCount, eventCount);
    }
}
