<template>
  <el-form ref="ruleFormref" :model="formData">
    <el-row getter="24">
      <template v-for="item in formItemAttrs" :key="item.prop">
        <el-col v-bind="item.col">
          <el-form-item :label="item.label" :prop="item.prop">
            <component
              :is="isComp(item.comp)"
              v-model="formData[item.prop]"
              :placeholder="item.placeholder"
              :options="item.options"
            />
          </el-form-item>
        </el-col>
      </template>
    </el-row>
    <el-row>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset(ruleFormref)">重置</el-button>
    </el-row>
  </el-form>
</template>

<script setup>
import { ref, reactive, computed } from "vue";

//表单数据
const formData = reactive({});
const ruleFormref = ref(null);

const props = defineProps({
  formItems: {
    type: Array,
    default: () => [],
  },
});
const formItemAttrs = computed(() => {
  const { formItems } = props;
  formItems.forEach((item) => {
    item.col = { xs: 24, sm: 12, md: 8, lg: 6, xl: 6 };
  });
  return formItems;
});

const emits = defineEmits(["search"]);
const isComp = (comp) => {
  return {
    input: "el-input",
    select: "el-select-v2",
  }[comp];
};
const handleSearch = () => {
  emits("search", formData);
};
const handleReset = (FormEl) => {
  if (!FormEl) return;
  FormEl.resetFields();
  emits("search", formData);
};
</script>
