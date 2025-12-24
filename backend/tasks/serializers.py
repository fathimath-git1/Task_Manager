from rest_framework import serializers

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = (
            'id',
            'title',
            'description',
            'due_date',
            'priority',
            'completed_percent',
            'completed',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_completed_percent(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError('completed_percent must be between 0 and 100')
        return value

    def validate(self, attrs):
        completed = attrs.get('completed')
        completed_percent = attrs.get('completed_percent')

        if completed is True:
            attrs['completed_percent'] = 100
        if completed_percent == 100:
            attrs['completed'] = True
        return attrs
