import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Chip,
  SegmentedButtons,
} from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { useVehicle } from '../context/VehicleContext';

const screenWidth = Dimensions.get('window').width;

const StatisticsScreen = () => {
  const { vehicles, violations, registeredVehicles } = useVehicle();
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  const statistics = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const filterDate = selectedPeriod === 'week' ? oneWeekAgo : oneMonthAgo;
    const filteredVehicles = vehicles.filter(
      vehicle => new Date(vehicle.timestamp) >= filterDate
    );
    const filteredViolations = violations.filter(
      violation => new Date(violation.timestamp) >= filterDate
    );

    // 기본 통계
    const totalVehicles = filteredVehicles.length;
    const registeredCount = filteredVehicles.filter(vehicle => 
      registeredVehicles.some(reg => reg.licensePlate === vehicle.licensePlate)
    ).length;
    const unregisteredCount = totalVehicles - registeredCount;
    const totalViolations = filteredViolations.length;

    // 일별 통계
    const dailyStats = {};
    filteredVehicles.forEach(vehicle => {
      const date = new Date(vehicle.timestamp).toDateString();
      if (!dailyStats[date]) {
        dailyStats[date] = { vehicles: 0, violations: 0 };
      }
      dailyStats[date].vehicles++;
    });

    filteredViolations.forEach(violation => {
      const date = new Date(violation.timestamp).toDateString();
      if (dailyStats[date]) {
        dailyStats[date].violations++;
      }
    });

    // 위반 차량 TOP 5
    const violationCounts = {};
    filteredViolations.forEach(violation => {
      violationCounts[violation.licensePlate] = 
        (violationCounts[violation.licensePlate] || 0) + 1;
    });

    const topViolators = Object.entries(violationCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([plate, count]) => ({ plate, count }));

    // 시간대별 통계
    const hourlyStats = Array(24).fill(0);
    filteredVehicles.forEach(vehicle => {
      const hour = new Date(vehicle.timestamp).getHours();
      hourlyStats[hour]++;
    });

    return {
      totalVehicles,
      registeredCount,
      unregisteredCount,
      totalViolations,
      dailyStats,
      topViolators,
      hourlyStats,
    };
  }, [vehicles, violations, registeredVehicles, selectedPeriod]);

  const chartData = {
    labels: Object.keys(statistics.dailyStats).slice(-7).map(date => 
      new Date(date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        data: Object.values(statistics.dailyStats).slice(-7).map(day => day.vehicles),
        color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const pieData = [
    {
      name: '등록된 차량',
      population: statistics.registeredCount,
      color: '#4caf50',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
    },
    {
      name: '미등록 차량',
      population: statistics.unregisteredCount,
      color: '#f44336',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
    },
  ];

  const hourlyData = {
    labels: ['0시', '6시', '12시', '18시'],
    datasets: [
      {
        data: [
          statistics.hourlyStats[0],
          statistics.hourlyStats[6],
          statistics.hourlyStats[12],
          statistics.hourlyStats[18],
        ],
      },
    ],
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title>통계</Title>
        <SegmentedButtons
          value={selectedPeriod}
          onValueChange={setSelectedPeriod}
          buttons={[
            { value: 'week', label: '1주일' },
            { value: 'month', label: '1개월' },
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* 기본 통계 카드 */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="directions-car" size={24} color="#1976d2" />
            <Title style={styles.statNumber}>{statistics.totalVehicles}</Title>
            <Paragraph>총 차량</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="check-circle" size={24} color="#4caf50" />
            <Title style={styles.statNumber}>{statistics.registeredCount}</Title>
            <Paragraph>등록된 차량</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="warning" size={24} color="#f44336" />
            <Title style={styles.statNumber}>{statistics.unregisteredCount}</Title>
            <Paragraph>미등록 차량</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="error" size={24} color="#ff9800" />
            <Title style={styles.statNumber}>{statistics.totalViolations}</Title>
            <Paragraph>위반 건수</Paragraph>
          </Card.Content>
        </Card>
      </View>

      {/* 일별 차량 통계 차트 */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>일별 차량 통계</Title>
          <LineChart
            data={chartData}
            width={screenWidth - 64}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#1976d2',
              },
            }}
            bezier
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* 차량 등록 현황 파이 차트 */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>차량 등록 현황</Title>
          <PieChart
            data={pieData}
            width={screenWidth - 64}
            height={220}
            chartConfig={{
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* 시간대별 통계 */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>시간대별 차량 통계</Title>
          <BarChart
            data={hourlyData}
            width={screenWidth - 64}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* 위반 차량 TOP 5 */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>위반 차량 TOP 5</Title>
          {statistics.topViolators.length > 0 ? (
            statistics.topViolators.map((violator, index) => (
              <View key={violator.plate} style={styles.violatorItem}>
                <Chip style={styles.rankChip}>#{index + 1}</Chip>
                <Paragraph style={styles.violatorPlate}>{violator.plate}</Paragraph>
                <Chip icon="error" style={styles.violationChip}>
                  {violator.count}회
                </Chip>
              </View>
            ))
          ) : (
            <Paragraph style={styles.noDataText}>위반 기록이 없습니다</Paragraph>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    elevation: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  segmentedButtons: {
    marginLeft: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  chartCard: {
    margin: 16,
    elevation: 2,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  violatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  rankChip: {
    backgroundColor: '#1976d2',
    minWidth: 40,
  },
  violatorPlate: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
  },
  violationChip: {
    backgroundColor: '#ff9800',
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
});

export default StatisticsScreen;
