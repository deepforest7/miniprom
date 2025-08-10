Page({
  data: {
    userList: [
      { id: 1, name: '张三', role: 'inspector', plant: '东南水厂' },
      { id: 2, name: '李四', role: 'station', plant: '西北水厂' },
      { id: 3, name: '王五', role: 'station', plant: '南门水厂' }
    ],
    roleOptions: [
      { label: '巡查员', value: 'inspector' },
      { label: '站长', value: 'station' }
    ],
    roleLabelList: ['巡查员', '站长']
  },
  onShow() {
    this.decorateUserList();
  },
  decorateUserList() {
    const { userList, roleOptions } = this.data;
    const newList = userList.map(u => {
      const idx = u.role === 'inspector' ? 0 : 1;
      return {
        ...u,
        roleIndex: idx,
        roleLabel: roleOptions[idx].label
      };
    });
    this.setData({ userList: newList });
  },
  onRoleChange(e) {
    const idx = e.currentTarget.dataset.index;
    const value = e.detail.value;
    const userList = this.data.userList;
    userList[idx].role = this.data.roleOptions[value].value;
    userList[idx].roleIndex = value;
    userList[idx].roleLabel = this.data.roleOptions[value].label;
    this.setData({ userList });
    // 实际开发中应同步到后端
  }
});
