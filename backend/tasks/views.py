from django.shortcuts import render
from rest_framework import permissions, viewsets

from .models import Task
from .serializers import TaskSerializer

# Create your views here.


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = (permissions.IsAuthenticated,)
    search_fields = ('title', 'description')
    ordering_fields = ('due_date', 'priority', 'created_at', 'updated_at', 'completed_percent')
    ordering = ('-created_at',)

    def get_queryset(self):
        qs = Task.objects.filter(user=self.request.user)

        status = (self.request.query_params.get('status') or '').strip().lower()
        if status == 'completed':
            qs = qs.filter(completed=True)
        elif status == 'pending':
            qs = qs.filter(completed=False)

        completed = (self.request.query_params.get('completed') or '').strip().lower()
        if completed in ('true', '1', 'yes', 'y'):
            qs = qs.filter(completed=True)
        elif completed in ('false', '0', 'no', 'n'):
            qs = qs.filter(completed=False)

        priority = (self.request.query_params.get('priority') or '').strip().lower()
        if priority in (Task.PRIORITY_LOW, Task.PRIORITY_MEDIUM, Task.PRIORITY_HIGH):
            qs = qs.filter(priority=priority)

        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
