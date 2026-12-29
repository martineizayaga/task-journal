PluginAPI.onReady(async () => {
  if (!PluginAPI.registerTaskDetailBlock) {
    PluginAPI.showSnack({
      msg: 'Task Journal needs task detail blocks, which this app version lacks.',
      type: 'ERROR',
    });
    return;
  }

  PluginAPI.registerTaskDetailBlock({ id: 'comments', label: 'Task Journal' });

  // Removing a plugin erases its stored data, so offer a backup.
  PluginAPI.registerMenuEntry({
    label: 'Export comments',
    icon: 'download',
    onClick: async () => {
      try {
        const comments = {};
        for (const key of await PluginAPI.listSyncedDataKeys('comment/')) {
          const raw = await PluginAPI.loadSyncedData(key);
          if (raw) comments[key] = raw;
        }
        const count = Object.keys(comments).length;
        if (!count) {
          PluginAPI.showSnack({ msg: 'There are no comments to export.', type: 'INFO' });
          return;
        }
        await PluginAPI.downloadFile(
          'timestamped-comments-' + new Date().toISOString().slice(0, 10) + '.json',
          JSON.stringify({ format: 'timestamped-comments', v: 1, comments }, null, 2),
        );
        PluginAPI.showSnack({ msg: 'Exporting ' + count + ' comments. Check that the file was saved.', type: 'INFO' });
      } catch (e) {
        PluginAPI.log.warn('Export failed', e);
        PluginAPI.showSnack({ msg: 'Export failed. Do not remove the plugin yet.', type: 'ERROR' });
      }
    },
  });

  PluginAPI.registerMenuEntry({
    label: 'Import comments',
    icon: 'upload',
    onClick: () => PluginAPI.showIndexHtmlAsView(),
  });

  PluginAPI.registerTaskContextMenuEntry({
    id: 'open-comments',
    label: 'Task Journal',
    icon: 'history_edu',
    showFor: ['TASK'],
    onClick: async ({ taskId }) => {
      await PluginAPI.selectTask(taskId);
      PluginAPI.showSnack({
        msg: 'Expand "Task Journal" in the task panel.',
        type: 'INFO',
      });
    },
  });
});
